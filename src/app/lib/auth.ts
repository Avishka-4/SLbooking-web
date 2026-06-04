import { type NextRequest, NextResponse } from 'next/server';
import { createRouteClient } from './supabase-server';
import { verifyAccessToken } from './jwt';

export interface AuthUser {
  sub: string;
  role: 'user' | 'admin';
}

export async function getAuth(request: NextRequest): Promise<AuthUser | null> {
  // 1. Try custom JWT (carries admin role, used by admin flows)
  const token = request.cookies.get('slb_access')?.value;
  if (token) {
    try {
      const payload = await verifyAccessToken(token);
      return { sub: payload.sub, role: payload.role };
    } catch {}
  }

  // 2. Fall back to Supabase session cookie (set by login/register/OAuth).
  //    Fast-path: if no Supabase-shaped cookie exists at all, skip the client call.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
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

export function unauthorized(message = 'Not authenticated'): NextResponse {
  return NextResponse.json({ error: { message, code: 'UNAUTHORIZED' } }, { status: 401 });
}

export function forbidden(message = 'Forbidden'): NextResponse {
  return NextResponse.json({ error: { message, code: 'FORBIDDEN' } }, { status: 403 });
}
