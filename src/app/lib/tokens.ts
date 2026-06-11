import { createHash, randomBytes } from 'crypto';
import { type NextResponse } from 'next/server';
import { supabase } from './supabase';

const REFRESH_DAYS = 30;

export function generateToken(): string {
  return randomBytes(32).toString('hex');
}

export function generateOTP(): string {
  const bytes = randomBytes(3);
  const n = ((bytes[0] << 16) | (bytes[1] << 8) | bytes[2]) % 1_000_000;
  return String(n).padStart(6, '0');
}

export function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export async function storeRefreshToken(userId: string, rawToken: string): Promise<void> {
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 86_400_000).toISOString();
  await supabase.from('refresh_tokens').insert({
    user_id: userId,
    token_hash: hashToken(rawToken),
    expires_at: expiresAt,
  });
}

export async function verifyAndRotateRefreshToken(rawToken: string): Promise<string | null> {
  const { data } = await supabase.rpc('rotate_refresh_token', { p_hash: hashToken(rawToken) });
  if (!data || !data.length) return null;
  const row = data[0] as { user_id: string; expires_at: string };
  if (new Date(row.expires_at) < new Date()) return null;
  return row.user_id;
}

export async function revokeUserRefreshTokens(userId: string): Promise<void> {
  await supabase.from('refresh_tokens').delete().eq('user_id', userId);
}

const BASE_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken: string): void {
  res.cookies.set('slb_access',   accessToken,  { ...BASE_COOKIE, maxAge: 24 * 60 * 60 });
  res.cookies.set('slb_refresh',  refreshToken, { ...BASE_COOKIE, maxAge: REFRESH_DAYS * 86_400 });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set('slb_access',  '', { ...BASE_COOKIE, maxAge: 0 });
  res.cookies.set('slb_refresh', '', { ...BASE_COOKIE, maxAge: 0 });
}

// Admin-specific cookies — separate namespace so admin sessions never bleed into the public site.
export function setAdminAuthCookie(res: NextResponse, accessToken: string): void {
  res.cookies.set('slba_access', accessToken, { ...BASE_COOKIE, maxAge: 7 * 24 * 60 * 60 });
}

export function clearAdminAuthCookie(res: NextResponse): void {
  res.cookies.set('slba_access', '', { ...BASE_COOKIE, maxAge: 0 });
}
