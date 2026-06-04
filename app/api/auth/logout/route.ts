import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies, hashToken, revokeUserRefreshTokens } from '@/app/lib/tokens';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth } from '@/app/lib/auth';

export async function POST(req: NextRequest) {
  const rawRefresh = req.cookies.get('slb_refresh')?.value;
  if (rawRefresh) {
    await db.from('refresh_tokens').delete().eq('token_hash', hashToken(rawRefresh)).catch(() => {});
  }

  const auth = await getAuth(req);
  if (auth) {
    await revokeUserRefreshTokens(auth.sub).catch(() => {});
  }

  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
