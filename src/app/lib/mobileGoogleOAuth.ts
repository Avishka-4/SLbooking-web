import {
  createHash,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { redis } from './redis';
import { supabase as db } from './supabase';
import { signAccessToken } from './jwt';
import { generateToken, hashToken, setAuthCookies } from './tokens';

const MOBILE_STATE_PREFIX = 'slbm_';
const MOBILE_CLIENT_ID = 'slbooking-mobile';
const DEFAULT_REDIRECT_URI = 'slbooking://auth/callback';
const STATE_TTL_SECONDS = 10 * 60;
const CODE_TTL_SECONDS = 2 * 60;
const REFRESH_DAYS = 30;

const CLIENT_STATE_RE = /^[A-Za-z0-9._~-]{16,256}$/;
const SERVER_STATE_RE = /^slbm_[A-Za-z0-9_-]{43}$/;
const CODE_RE = /^[A-Za-z0-9_-]{43}$/;
const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;

type MobileStateRecord = {
  clientState: string;
  codeChallenge: string;
  redirectUri: string;
  expiresAt: number;
};

type MobileCodeRecord = {
  userId: string;
  codeChallenge: string;
  redirectUri: string;
  expiresAt: number;
};

class MobileOAuthError extends Error {
  constructor(readonly oauthCode: string) {
    super(oauthCode);
  }
}

let redisReadyPromise: Promise<void> | null = null;

function allowedRedirectUris(): Set<string> {
  const configured = (process.env.MOBILE_AUTH_REDIRECT_URIS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  return new Set([DEFAULT_REDIRECT_URI, ...configured]);
}

function isAllowedRedirectUri(value: string | null): value is string {
  return Boolean(value && allowedRedirectUris().has(value));
}

function noStore<T extends NextResponse>(response: T): T {
  response.headers.set('Cache-Control', 'no-store, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  return response;
}

function jsonError(message: string, status: number, code: string): NextResponse {
  return noStore(NextResponse.json({ error: { message, code } }, { status }));
}

function mobileRedirect(
  redirectUri: string,
  params: Record<string, string | undefined>,
): NextResponse {
  const target = new URL(redirectUri);
  for (const [key, value] of Object.entries(params)) {
    if (value) target.searchParams.set(key, value);
  }
  return noStore(NextResponse.redirect(target, 302));
}

function waitForRedisReady(): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('OAuth storage connection timed out'));
    }, 5_000);

    const cleanup = () => {
      clearTimeout(timeout);
      redis.off('ready', onReady);
      redis.off('error', onError);
      redis.off('end', onEnd);
    };
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('OAuth storage connection failed'));
    };
    const onEnd = () => {
      cleanup();
      reject(new Error('OAuth storage connection closed'));
    };

    redis.once('ready', onReady);
    redis.once('error', onError);
    redis.once('end', onEnd);
  });
}

async function ensureRedisReady(): Promise<void> {
  if (redis.status === 'ready') return;
  if (!redisReadyPromise) {
    redisReadyPromise = (async () => {
      if (redis.status === 'wait' || redis.status === 'end') {
        await redis.connect();
      } else if (redis.status !== 'ready') {
        await waitForRedisReady();
      }
      await redis.ping();
    })().finally(() => {
      redisReadyPromise = null;
    });
  }
  await redisReadyPromise;
}

function storageKey(kind: 'state' | 'code', raw: string): string {
  return `oauth:google:mobile:${kind}:${hashToken(raw)}`;
}

async function storeOnce(
  key: string,
  value: MobileStateRecord | MobileCodeRecord,
  ttlSeconds: number,
): Promise<void> {
  await ensureRedisReady();
  const result = await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds, 'NX');
  if (result !== 'OK') throw new Error('OAuth value collision');
}

async function consumeOnce<T>(key: string): Promise<T | null> {
  await ensureRedisReady();
  const result = await redis.eval(
    "local v=redis.call('GET',KEYS[1]); if v then redis.call('DEL',KEYS[1]); end; return v",
    1,
    key,
  );
  if (typeof result !== 'string') return null;
  try {
    return JSON.parse(result) as T;
  } catch {
    return null;
  }
}

async function consumeCodeIfMatches(
  key: string,
  expectedChallenge: string,
  expectedRedirectUri: string,
): Promise<MobileCodeRecord | null> {
  await ensureRedisReady();
  const result = await redis.eval(
    [
      "local raw=redis.call('GET',KEYS[1])",
      "if not raw then return nil end",
      "local ok,record=pcall(cjson.decode,raw)",
      "if not ok then redis.call('DEL',KEYS[1]); return nil end",
      "if record.codeChallenge~=ARGV[1] or record.redirectUri~=ARGV[2] then return nil end",
      "redis.call('DEL',KEYS[1])",
      "return raw",
    ].join(';'),
    1,
    key,
    expectedChallenge,
    expectedRedirectUri,
  );
  if (typeof result !== 'string') return null;
  try {
    return JSON.parse(result) as MobileCodeRecord;
  } catch {
    return null;
  }
}

function requestIdentifier(request: NextRequest): string {
  const lastForwardedValue = (headerName: string) => request.headers
    .get(headerName)
    ?.split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .pop();
  // Prefer headers supplied/normalized by the deployment proxy. For generic
  // X-Forwarded-For, use the final hop so a caller cannot evade the local
  // limit merely by prepending arbitrary values.
  const platformForwarded = lastForwardedValue('x-vercel-forwarded-for');
  const realIp = request.headers.get('x-real-ip')?.trim();
  const forwarded = lastForwardedValue('x-forwarded-for');
  const candidate = platformForwarded || realIp || forwarded || 'unknown';
  return /^[A-Fa-f0-9:.]{3,64}$/.test(candidate) ? candidate : 'unknown';
}

async function withinRateLimit(
  request: NextRequest,
  scope: 'start' | 'exchange',
  perClientLimit: number,
  globalLimit: number,
  windowSeconds = 10 * 60,
): Promise<boolean> {
  await ensureRedisReady();
  const bucket = Math.floor(Date.now() / (windowSeconds * 1_000));
  const clientHash = hashToken(requestIdentifier(request));
  const prefix = `oauth:google:mobile:rate:${scope}:${bucket}`;
  const result = await redis.eval(
    [
      "local globalCount=tonumber(redis.call('GET',KEYS[1]) or '0')",
      "if globalCount>=tonumber(ARGV[3]) then return {-1,globalCount} end",
      "local clientCount=redis.call('INCR',KEYS[2])",
      "if clientCount==1 then redis.call('EXPIRE',KEYS[2],ARGV[1]) end",
      "if clientCount>tonumber(ARGV[2]) then return {clientCount,globalCount} end",
      "globalCount=redis.call('INCR',KEYS[1])",
      "if globalCount==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end",
      "return {clientCount,globalCount}",
    ].join(';'),
    2,
    `${prefix}:global`,
    `${prefix}:client:${clientHash}`,
    windowSeconds + 30,
    perClientLimit,
    globalLimit,
  );

  if (!Array.isArray(result) || result.length !== 2) return false;
  const clientCount = Number(result[0]);
  const globalCount = Number(result[1]);
  return Number.isFinite(clientCount)
    && Number.isFinite(globalCount)
    && clientCount > 0
    && clientCount <= perClientLimit;
}

function callbackUrl(): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  return `${appUrl.replace(/\/$/, '')}/api/auth/google/callback`;
}

function pkceChallenge(verifier: string): string {
  return createHash('sha256')
    .update(verifier, 'ascii')
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBytes = Buffer.from(left, 'ascii');
  const rightBytes = Buffer.from(right, 'ascii');
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function safeOAuthError(value: string | null): string {
  if (value === 'access_denied') return 'access_denied';
  return 'google_auth_failed';
}

async function googleUserFromCode(code: string): Promise<{
  id: string;
  email: string;
  name: string;
  picture?: string;
}> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new MobileOAuthError('google_not_configured');

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl(),
      grant_type: 'authorization_code',
    }),
    cache: 'no-store',
  });

  if (!tokenResponse.ok) {
    console.error('[google/mobile] Google token exchange failed:', tokenResponse.status);
    throw new MobileOAuthError('token_exchange_failed');
  }

  const tokenPayload = await tokenResponse.json() as { access_token?: string };
  if (!tokenPayload.access_token) throw new MobileOAuthError('token_exchange_failed');

  const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenPayload.access_token}` },
    cache: 'no-store',
  });
  if (!userResponse.ok) {
    console.error('[google/mobile] Google userinfo failed:', userResponse.status);
    throw new MobileOAuthError('userinfo_failed');
  }

  const googleUser = await userResponse.json() as {
    id?: string;
    email?: string;
    name?: string;
    picture?: string;
    verified_email?: boolean;
  };
  if (
    !googleUser.id ||
    !googleUser.email ||
    !googleUser.name ||
    googleUser.verified_email !== true
  ) {
    throw new MobileOAuthError('unverified_google_email');
  }

  return {
    id: googleUser.id,
    email: googleUser.email,
    name: googleUser.name,
    picture: googleUser.picture,
  };
}

async function markGoogleEmailVerified(userId: string): Promise<void> {
  const { error } = await db
    .from('users')
    .update({ is_verified: true })
    .eq('id', userId);
  if (error) {
    throw new MobileOAuthError('account_update_failed');
  }
}

async function ensureGoogleProfile(
  userId: string,
  googleUser: { name: string; picture?: string },
): Promise<void> {
  const { data: existingProfile, error: lookupError } = await db
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  if (lookupError) throw new MobileOAuthError('profile_lookup_failed');
  if (existingProfile) return;

  const { error: insertError } = await db.from('profiles').insert({
    id: userId,
    name: googleUser.name.trim(),
    avatar_url: googleUser.picture ?? null,
    joined_date: new Date().toISOString(),
  });
  if (!insertError) return;

  // Treat a profile created by a concurrent callback as success.
  const { data: racedProfile, error: raceLookupError } = await db
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  if (raceLookupError || !racedProfile) {
    throw new MobileOAuthError('profile_create_failed');
  }
}

async function findOrCreatePublicUser(googleUser: {
  email: string;
  name: string;
  picture?: string;
}): Promise<{ id: string; role: string }> {
  const email = googleUser.email.toLowerCase().trim();
  const { data: existing, error: lookupError } = await db
    .from('users')
    .select('id, role')
    .eq('email', email)
    .maybeSingle();

  if (lookupError) throw new MobileOAuthError('account_lookup_failed');
  if (existing) {
    if (existing.role !== 'user') throw new MobileOAuthError('admin_web_only');
    await markGoogleEmailVerified(existing.id);
    await ensureGoogleProfile(existing.id, googleUser);
    return existing;
  }

  const id = randomUUID();
  const { error: insertError } = await db.from('users').insert({
    id,
    email,
    password_hash: 'GOOGLE_OAUTH',
    role: 'user',
    is_verified: true,
  });

  if (insertError) {
    // A concurrent callback may have created the same verified-email user.
    const { data: racedUser, error: raceLookupError } = await db
      .from('users')
      .select('id, role')
      .eq('email', email)
      .maybeSingle();
    if (raceLookupError || !racedUser) throw new MobileOAuthError('account_create_failed');
    if (racedUser.role !== 'user') throw new MobileOAuthError('admin_web_only');
    await markGoogleEmailVerified(racedUser.id);
    await ensureGoogleProfile(racedUser.id, googleUser);
    return racedUser;
  }

  await ensureGoogleProfile(id, googleUser);
  return { id, role: 'user' };
}

export function isMobileGoogleOAuthState(value: string | null): boolean {
  return Boolean(value && SERVER_STATE_RE.test(value));
}

export async function startMobileGoogleOAuth(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const responseType = searchParams.get('response_type');
  const mobileClientId = searchParams.get('client_id');
  const redirectUri = searchParams.get('redirect_uri');
  const clientState = searchParams.get('state');
  const codeChallenge = searchParams.get('code_challenge');
  const challengeMethod = searchParams.get('code_challenge_method');

  if (!isAllowedRedirectUri(redirectUri)) {
    return jsonError('Invalid mobile redirect URI', 400, 'INVALID_REDIRECT_URI');
  }
  if (
    responseType !== 'code' ||
    mobileClientId !== MOBILE_CLIENT_ID ||
    challengeMethod !== 'S256' ||
    !clientState ||
    !CLIENT_STATE_RE.test(clientState) ||
    !codeChallenge ||
    !CHALLENGE_RE.test(codeChallenge)
  ) {
    return mobileRedirect(redirectUri, {
      error: 'invalid_request',
      state: clientState && CLIENT_STATE_RE.test(clientState) ? clientState : undefined,
    });
  }

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  if (!googleClientId || !process.env.GOOGLE_CLIENT_SECRET) {
    return mobileRedirect(redirectUri, { error: 'google_not_configured', state: clientState });
  }

  try {
    const allowed = await withinRateLimit(request, 'start', 12, 2_000);
    if (!allowed) {
      return mobileRedirect(redirectUri, {
        error: 'rate_limited',
        state: clientState,
      });
    }

    const serverState = `${MOBILE_STATE_PREFIX}${randomBytes(32).toString('base64url')}`;
    const record: MobileStateRecord = {
      clientState,
      codeChallenge,
      redirectUri,
      expiresAt: Date.now() + STATE_TTL_SECONDS * 1_000,
    };
    await storeOnce(storageKey('state', serverState), record, STATE_TTL_SECONDS);

    const params = new URLSearchParams({
      client_id: googleClientId,
      redirect_uri: callbackUrl(),
      response_type: 'code',
      scope: 'openid email profile',
      prompt: 'select_account',
      state: serverState,
    });
    return noStore(NextResponse.redirect(
      `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      302,
    ));
  } catch {
    console.error('[google/mobile] OAuth state storage unavailable');
    return mobileRedirect(redirectUri, { error: 'temporarily_unavailable', state: clientState });
  }
}

export async function handleMobileGoogleCallback(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const serverState = searchParams.get('state');
  const fallbackRedirect = DEFAULT_REDIRECT_URI;
  if (!serverState || !SERVER_STATE_RE.test(serverState)) {
    return mobileRedirect(fallbackRedirect, { error: 'invalid_or_expired_state' });
  }

  let stateRecord: MobileStateRecord | null;
  try {
    stateRecord = await consumeOnce<MobileStateRecord>(storageKey('state', serverState));
  } catch {
    console.error('[google/mobile] OAuth state storage unavailable during callback');
    return mobileRedirect(fallbackRedirect, { error: 'temporarily_unavailable' });
  }

  if (
    !stateRecord ||
    stateRecord.expiresAt < Date.now() ||
    !isAllowedRedirectUri(stateRecord.redirectUri) ||
    !CLIENT_STATE_RE.test(stateRecord.clientState) ||
    !CHALLENGE_RE.test(stateRecord.codeChallenge)
  ) {
    return mobileRedirect(fallbackRedirect, { error: 'invalid_or_expired_state' });
  }

  const providerError = searchParams.get('error');
  if (providerError) {
    return mobileRedirect(stateRecord.redirectUri, {
      error: safeOAuthError(providerError),
      state: stateRecord.clientState,
    });
  }

  const code = searchParams.get('code');
  if (!code || code.length > 2_048) {
    return mobileRedirect(stateRecord.redirectUri, {
      error: 'no_code',
      state: stateRecord.clientState,
    });
  }

  try {
    const googleUser = await googleUserFromCode(code);
    const user = await findOrCreatePublicUser(googleUser);
    if (user.role !== 'user') throw new MobileOAuthError('admin_web_only');

    const exchangeCode = randomBytes(32).toString('base64url');
    const codeRecord: MobileCodeRecord = {
      userId: user.id,
      codeChallenge: stateRecord.codeChallenge,
      redirectUri: stateRecord.redirectUri,
      expiresAt: Date.now() + CODE_TTL_SECONDS * 1_000,
    };
    await storeOnce(storageKey('code', exchangeCode), codeRecord, CODE_TTL_SECONDS);

    return mobileRedirect(stateRecord.redirectUri, {
      code: exchangeCode,
      state: stateRecord.clientState,
    });
  } catch (error) {
    const oauthCode = error instanceof MobileOAuthError
      ? error.oauthCode
      : 'unexpected';
    if (!(error instanceof MobileOAuthError)) {
      console.error('[google/mobile] Unexpected callback failure');
    }
    return mobileRedirect(stateRecord.redirectUri, {
      error: oauthCode,
      state: stateRecord.clientState,
    });
  }
}

export async function exchangeMobileGoogleCode(request: NextRequest): Promise<NextResponse> {
  let body: { code?: unknown; code_verifier?: unknown; redirect_uri?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonError('Invalid request body', 400, 'INVALID_REQUEST');
  }

  const code = typeof body.code === 'string' ? body.code : '';
  const verifier = typeof body.code_verifier === 'string' ? body.code_verifier : '';
  const redirectUri = typeof body.redirect_uri === 'string' ? body.redirect_uri : '';
  if (!CODE_RE.test(code) || !VERIFIER_RE.test(verifier) || !isAllowedRedirectUri(redirectUri)) {
    return jsonError('Invalid authorization exchange', 400, 'INVALID_GRANT');
  }

  try {
    const allowed = await withinRateLimit(request, 'exchange', 30, 5_000);
    if (!allowed) {
      return jsonError('Too many Google sign-in attempts. Please try again later.', 429, 'RATE_LIMITED');
    }
  } catch {
    console.error('[google/mobile] OAuth rate-limit storage unavailable');
    return jsonError('Google sign-in is temporarily unavailable', 503, 'TEMPORARILY_UNAVAILABLE');
  }

  const actualChallenge = pkceChallenge(verifier);
  let record: MobileCodeRecord | null;
  try {
    // Compare the PKCE challenge and exact redirect inside Redis, then delete
    // only on a match. A bad verifier cannot burn a legitimate one-time code.
    record = await consumeCodeIfMatches(
      storageKey('code', code),
      actualChallenge,
      redirectUri,
    );
  } catch {
    console.error('[google/mobile] OAuth code storage unavailable during exchange');
    return jsonError('Google sign-in is temporarily unavailable', 503, 'TEMPORARILY_UNAVAILABLE');
  }

  if (
    !record ||
    record.expiresAt < Date.now() ||
    record.redirectUri !== redirectUri ||
    !CHALLENGE_RE.test(record.codeChallenge) ||
    !constantTimeEqual(actualChallenge, record.codeChallenge)
  ) {
    return jsonError('Authorization code is invalid or expired', 400, 'INVALID_GRANT');
  }

  try {
    const { data: user, error: userError } = await db
      .from('users')
      .select('id, role')
      .eq('id', record.userId)
      .maybeSingle();
    if (userError || !user) return jsonError('User account is unavailable', 401, 'UNAUTHORIZED');
    if (user.role !== 'user') return jsonError(
      'Administrator accounts must use the website portal.',
      403,
      'ADMIN_WEB_ONLY',
    );

    const accessToken = await signAccessToken({ sub: user.id, role: 'user' });
    const refreshToken = generateToken();
    const { error: refreshError } = await db.from('refresh_tokens').insert({
      user_id: user.id,
      token_hash: hashToken(refreshToken),
      expires_at: new Date(Date.now() + REFRESH_DAYS * 86_400_000).toISOString(),
    });
    if (refreshError) throw new Error('Refresh token persistence failed');

    const response = noStore(NextResponse.json({ success: true }));
    setAuthCookies(response, accessToken, refreshToken);
    return response;
  } catch {
    console.error('[google/mobile] Session exchange failed');
    return jsonError('Could not create a mobile session', 500, 'SESSION_EXCHANGE_FAILED');
  }
}
