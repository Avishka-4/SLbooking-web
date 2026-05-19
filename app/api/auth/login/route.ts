import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { signAccessToken } from '@/lib/jwt';
import { generateToken, storeRefreshToken, setAuthCookies } from '@/lib/tokens';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email?: string; password?: string };
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: { message: 'Email and password are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { rows } = await db.query<{
      id: string;
      role: string;
      password_hash: string;
    }>(
      'SELECT u.id, u.role, u.password_hash, p.name, p.phone, p.location, p.bio, p.avatar_url, p.joined_date FROM users u JOIN profiles p ON p.id = u.id WHERE u.email = $1',
      [email.toLowerCase().trim()],
    );

    if (!rows.length) {
      return NextResponse.json(
        { error: { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' } },
        { status: 401 },
      );
    }

    const user = rows[0] as {
      id: string; role: string; password_hash: string;
      name: string; phone: string; location: string; bio: string;
      avatar_url: string; joined_date: Date;
    };
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' } },
        { status: 401 },
      );
    }

    const accessToken = await signAccessToken({ sub: user.id, role: user.role as 'user' | 'admin' });
    const rawRefresh = generateToken();
    await storeRefreshToken(user.id, rawRefresh);

    const res = NextResponse.json({
      id: user.id,
      name: user.name,
      email: email.toLowerCase().trim(),
      phone: user.phone ?? undefined,
      location: user.location ?? undefined,
      bio: user.bio ?? undefined,
      avatar: user.avatar_url ?? undefined,
      joinedDate: new Date(user.joined_date).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      // Included for mobile app — store in SecureStore; web uses the httpOnly cookie
      access_token: accessToken,
      refresh_token: rawRefresh,
    });
    setAuthCookies(res, accessToken, rawRefresh);
    return res;
  } catch (err) {
    console.error('[login]', err);
    return NextResponse.json({ error: { message: 'Login failed' } }, { status: 500 });
  }
}
