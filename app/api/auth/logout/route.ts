import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { revokeUserRefreshTokens, clearAuthCookies } from '@/lib/tokens';

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (auth) {
    await revokeUserRefreshTokens(auth.sub).catch(() => {});
  }
  const res = new NextResponse(null, { status: 204 });
  clearAuthCookies(res);
  return res;
}
