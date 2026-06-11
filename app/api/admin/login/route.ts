import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase as db } from '@/app/lib/supabase';
import { signAccessToken } from '@/app/lib/jwt';
import { setAdminAuthCookie } from '@/app/lib/tokens';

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

    if (!user || user.role !== 'admin') {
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

    // Admin uses slba_access — never touches slb_access so the public site stays logged out.
    const accessToken = await signAccessToken({ sub: user.id, role: 'admin' });

    const body = {
      id: user.id,
      name: profile?.name ?? email.split('@')[0],
      email,
      role: 'admin',
    };

    const res = NextResponse.json(body);
    setAdminAuthCookie(res, accessToken);
    // Clear any stale public-user cookies so the public site shows as logged out.
    res.cookies.set('slb_access',  '', { httpOnly: true, path: '/', maxAge: 0 });
    res.cookies.set('slb_refresh', '', { httpOnly: true, path: '/', maxAge: 0 });
    return res;
  } catch (err) {
    console.error('[/api/admin/login]', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
