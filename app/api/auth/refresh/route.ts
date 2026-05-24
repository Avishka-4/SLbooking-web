import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signAccessToken } from '@/lib/jwt';
import { verifyAndRotateRefreshToken, storeRefreshToken, generateToken, setAuthCookies } from '@/lib/tokens';

export async function POST(request: NextRequest) {
  try {
    const rawRefresh = request.cookies.get('slb_refresh')?.value;
    if (!rawRefresh) {
      return NextResponse.json({ error: { message: 'No refresh token' } }, { status: 401 });
    }

    const userId = await verifyAndRotateRefreshToken(rawRefresh);
    if (!userId) {
      return NextResponse.json({ error: { message: 'Invalid or expired refresh token' } }, { status: 401 });
    }

    const { rows } = await db.query<{ role: string }>('SELECT role FROM users WHERE id = $1', [userId]);
    if (!rows.length) {
      return NextResponse.json({ error: { message: 'User not found' } }, { status: 401 });
    }

    const accessToken = await signAccessToken({ sub: userId, role: rows[0].role as 'user' | 'admin' });
    const newRawRefresh = generateToken();
    await storeRefreshToken(userId, newRawRefresh);

    const res = NextResponse.json({ ok: true });
    setAuthCookies(res, accessToken, newRawRefresh);
    return res;
  } catch (err) {
    console.error('[refresh]', err);
    return NextResponse.json({ error: { message: 'Token refresh failed' } }, { status: 500 });
  }
}
