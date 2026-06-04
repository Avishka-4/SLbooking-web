import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { supabase as db } from '@/app/lib/supabase';
import { signAccessToken } from '@/app/lib/jwt';
import { generateToken, generateOTP, hashToken, storeRefreshToken, setAuthCookies } from '@/app/lib/tokens';
import { sendVerificationEmail } from '@/app/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string; password?: string; name?: string; phone?: string };
    const { email, password, name, phone } = body;

    if (!email || !password || !name || !phone) {
      return NextResponse.json({ message: 'email, password, name, and phone are required' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ message: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const normalised = email.toLowerCase().trim();

    const { data: existing } = await db.from('users').select('id').eq('email', normalised).maybeSingle();
    if (existing) {
      return NextResponse.json({ message: 'An account with this email already exists' }, { status: 409 });
    }

    const id = randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);

    const { error: insertErr } = await db.from('users').insert({
      id,
      email: normalised,
      password_hash: passwordHash,
      role: 'user',
      is_verified: false,
    });
    if (insertErr) {
      console.error('[register] insert user:', insertErr);
      return NextResponse.json({ message: 'Registration failed' }, { status: 500 });
    }

    await db.from('profiles').insert({
      id,
      name: name.trim(),
      phone: phone.trim(),
      joined_date: new Date().toISOString(),
    });

    // Send OTP email — non-fatal
    try {
      const otp = generateOTP();
      const { error: tokenErr } = await db.from('email_verification_tokens').insert({
        user_id: id,
        otp_hash: hashToken(otp),
        expires_at: new Date(Date.now() + 15 * 60_000).toISOString(),
      });
      if (!tokenErr) {
        sendVerificationEmail(normalised, name.trim(), otp).catch(() => {});
      }
    } catch {}

    const accessToken = await signAccessToken({ sub: id, role: 'user' });
    const refreshToken = generateToken();
    await storeRefreshToken(id, refreshToken);

    const res = NextResponse.json(
      {
        id,
        name: name.trim(),
        email: normalised,
        phone: phone.trim(),
        joinedDate: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      },
      { status: 201 },
    );
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch (err) {
    console.error('[/api/auth/register]', err);
    return NextResponse.json({ message: 'Registration failed' }, { status: 500 });
  }
}
