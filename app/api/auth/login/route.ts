import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase as db } from '@/app/lib/supabase';
import { signAccessToken } from '@/app/lib/jwt';
import { generateToken, storeRefreshToken, setAuthCookies } from '@/app/lib/tokens';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json() as { email: string; password: string };

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    const { data: user } = await db
      .from('users')
      .select('id, password_hash, role')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();

    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const { data: profile } = await db
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    const accessToken = await signAccessToken({ sub: user.id, role: user.role });
    const refreshToken = generateToken();
    await storeRefreshToken(user.id, refreshToken);

    const body = {
      id: user.id,
      name: profile?.name ?? email.split('@')[0],
      email,
      role: user.role,
      avatar: profile?.avatar_url ?? null,
    };

    const res = NextResponse.json(body);
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch (err) {
    console.error('[/api/auth/login]', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
