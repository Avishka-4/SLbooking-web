import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, unauthorized } from '@/lib/auth';
import { signAccessToken } from '@/app/lib/jwt';
import { generateToken, storeRefreshToken, setAuthCookies } from '@/app/lib/tokens';

// Issues regular user-session cookies for the admin so they can browse the
// public site while signed in. The admin session (slba_access) is untouched.
export async function GET(req: NextRequest) {
  const auth = await getAdminAuth(req);
  if (!auth) return unauthorized();

  try {
    const accessToken = await signAccessToken({ sub: auth.sub, role: 'admin' });
    const refreshToken = generateToken();
    await storeRefreshToken(auth.sub, refreshToken);

    const res = NextResponse.json({ ok: true });
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch (err) {
    console.error('[GET /api/admin/view-as-user]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
