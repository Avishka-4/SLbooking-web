import { type NextRequest, NextResponse } from 'next/server';
import { createRouteClient } from './supabase-server';
import { verifyAccessToken } from './jwt';
import { hashToken } from './tokens';
import { supabase } from './supabase';

export interface AuthUser {
  sub: string;
  role: 'user' | 'admin';
}

async function getCurrentAppUser(userId: string): Promise<AuthUser | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await (supabase.from('users') as any)
      .select('role')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return { sub: userId, role: data.role === 'admin' ? 'admin' : 'user' };
  } catch {
    return null;
  }
}

export async function getAuth(request: NextRequest): Promise<AuthUser | null> {
  // 1. Try the custom JWT (slb_access), then confirm its account is still active.
  const token = request.cookies.get('slb_access')?.value;
  if (token) {
    try {
      const payload = await verifyAccessToken(token);
      // A signed token is not enough: account deletion must revoke access
      // immediately instead of waiting for this token to expire.
      return await getCurrentAppUser(payload.sub);
    } catch {}
  }

  // 2. slb_access expired? Try slb_refresh — validate without rotating
  const rawRefresh = request.cookies.get('slb_refresh')?.value;
  if (rawRefresh && supabase) {
    try {
      const hash = hashToken(rawRefresh);
      const { data: rtData } = await supabase
        .from('refresh_tokens')
        .select('user_id, expires_at')
        .eq('token_hash', hash)
        .maybeSingle();
      const rt = rtData as { user_id: string; expires_at: string } | null;

      if (rt && new Date(rt.expires_at) > new Date()) {
        return await getCurrentAppUser(rt.user_id);
      }
    } catch {}
  }

  // 3. Fall back to Supabase session cookie (OAuth / Supabase email login)
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const hasSbCookie = request.cookies.getAll().some(
    (c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'),
  );
  if (!hasSbCookie) return null;

  try {
    const { client } = createRouteClient(request);
    // getUser verifies the token with Supabase Auth. getSession only decodes the
    // cookie locally and could accept a session after its account was deleted.
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return null;
    return await getCurrentAppUser(user.id);
  } catch {
    return null;
  }
}

/** Admin-only auth — reads the separate slba_access cookie, never slb_access. */
export async function getAdminAuth(request: NextRequest): Promise<AuthUser | null> {
  const token = request.cookies.get('slba_access')?.value;
  if (!token) return null;
  try {
    const payload = await verifyAccessToken(token);
    if (payload.role !== 'admin') return null;
    return { sub: payload.sub, role: 'admin' };
  } catch {
    return null;
  }
}

export function unauthorized(message = 'Not authenticated'): NextResponse {
  return NextResponse.json({ error: { message, code: 'UNAUTHORIZED' } }, { status: 401 });
}

export function forbidden(message = 'Forbidden'): NextResponse {
  return NextResponse.json({ error: { message, code: 'FORBIDDEN' } }, { status: 403 });
}
