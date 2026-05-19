import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { signAccessToken } from '@/lib/jwt';
import { generateToken, storeRefreshToken, setAuthCookies } from '@/lib/tokens';
import { sendWelcomeEmail } from '@/lib/mailer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      email?: string;
      password?: string;
      name?: string;
      phone?: string;
    };
    const { email, password, name, phone } = body;

    if (!email || !password || !name || !phone) {
      return NextResponse.json(
        { error: { message: 'email, password, name, and phone are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: { message: 'Password must be at least 8 characters', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const normalised = email.toLowerCase().trim();
    const { rows: existing } = await db.query('SELECT id FROM users WHERE email = $1', [normalised]);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: { message: 'Email already registered', code: 'CONFLICT' } },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const { rows: [user] } = await db.query<{ id: string; role: string }>(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, role',
      [normalised, passwordHash],
    );

    await db.query(
      'INSERT INTO profiles (id, name, phone) VALUES ($1, $2, $3)',
      [user.id, name.trim(), phone.trim()],
    );

    sendWelcomeEmail(normalised, name.trim()).catch((err) => {
      console.error('[register] welcome email failed:', err);
    });

    const accessToken = await signAccessToken({ sub: user.id, role: user.role as 'user' | 'admin' });
    const rawRefresh = generateToken();
    await storeRefreshToken(user.id, rawRefresh);

    const res = NextResponse.json(
      {
        id: user.id,
        name: name.trim(),
        email: normalised,
        phone: phone.trim(),
        joinedDate: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        // Included for mobile app — store in SecureStore; web uses the httpOnly cookie
        access_token: accessToken,
        refresh_token: rawRefresh,
      },
      { status: 201 },
    );
    setAuthCookies(res, accessToken, rawRefresh);
    return res;
  } catch (err) {
    console.error('[register]', err);
    return NextResponse.json({ error: { message: 'Registration failed' } }, { status: 500 });
  }
}
