import { type NextRequest, NextResponse } from 'next/server';
import { createRouteClient } from './supabase-server';
import { verifyAccessToken } from './jwt';
import { hashToken } from './tokens';
import { supabase } from './supabase';

export interface AuthUser {
  sub: string;
  role: 'user' | 'admin';
}

export async function getAuth(request: NextRequest): Promise<AuthUser | null> {
  // 1. Try custom JWT (slb_access) — fast path, no DB call
  const token = request.cookies.get('slb_access')?.value;
  if (token) {
    try {
      const payload = await verifyAccessToken(token);
      return { sub: payload.sub, role: payload.role };
    } catch {}
  }

  // 2. slb_access expired? Try slb_refresh — validate without rotating
  const rawRefresh = request.cookies.get('slb_refresh')?.value;
  if (rawRefresh && supabase) {
    try {
      const hash = hashToken(rawRefresh);
      const { data: rt } = await supabase
        .from('refresh_tokens')
        .select('user_id, expires_at')
        .eq('token_hash', hash)
        .maybeSingle();

      if (rt && new Date(rt.expires_at) > new Date()) {
        const { data: usr } = await supabase
          .from('users')
          .select('role')
          .eq('id', rt.user_id)
          .maybeSingle();
        return { sub: rt.user_id, role: (usr?.role as 'user' | 'admin') ?? 'user' };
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
    const { data: { session } } = await client.auth.getSession();
    if (!session?.user) return null;
    return { sub: session.user.id, role: 'user' };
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
