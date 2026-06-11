import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { signAccessToken } from '@/app/lib/jwt';
import { generateToken, storeRefreshToken, hashToken, setAuthCookies } from '@/app/lib/tokens';

export async function POST(req: NextRequest) {
  const rawToken = req.cookies.get('slb_refresh')?.value;
  if (!rawToken) {
    return NextResponse.json({ error: { message: 'No refresh token', code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const hash = hashToken(rawToken);

  const { data: row } = await db
    .from('refresh_tokens')
    .select('user_id, expires_at')
    .eq('token_hash', hash)
    .maybeSingle();

  if (!row || new Date(row.expires_at) < new Date()) {
    return NextResponse.json({ error: { message: 'Invalid or expired refresh token', code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  // Rotate: delete the used token to prevent replay
  await db.from('refresh_tokens').delete().eq('token_hash', hash);

  const { data: user } = await db.from('users').select('role').eq('id', row.user_id).maybeSingle();
  if (!user || user.role === 'admin') {
    // Admin users must authenticate via /api/admin/login — not via the public refresh flow.
    return NextResponse.json({ error: { message: 'Unauthorized', code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const accessToken = await signAccessToken({ sub: row.user_id, role: user.role });
  const newRefreshToken = generateToken();
  await storeRefreshToken(row.user_id, newRefreshToken);

  const res = NextResponse.json({ ok: true });
  setAuthCookies(res, accessToken, newRefreshToken);
  return res;
}
