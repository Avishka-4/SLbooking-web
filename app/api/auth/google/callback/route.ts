import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabase as db } from '@/app/lib/supabase';
import { signAccessToken } from '@/app/lib/jwt';
import { generateToken, storeRefreshToken, setAuthCookies } from '@/app/lib/tokens';

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const { searchParams } = new URL(request.url);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const storedState = request.cookies.get('google_oauth_state')?.value;

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
    }

    const { access_token } = await tokenRes.json() as { access_token: string };

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
    }

    const googleUser = await userRes.json() as {
      id: string;
      email: string;
      name: string;
      picture?: string;
    };

    const email = googleUser.email.toLowerCase().trim();

    let { data: user } = await db
      .from('users')
      .select('id, role')
      .eq('email', email)
      .maybeSingle();

    if (!user) {
      const id = randomUUID();
      const { error: insertErr } = await db.from('users').insert({
        id,
        email,
        password_hash: 'GOOGLE_OAUTH',
        role: 'user',
        is_verified: true,
      });

      if (insertErr) {
        console.error('[google/callback] insert user:', insertErr);
        return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
      }

      await db.from('profiles').insert({
        id,
        name: googleUser.name,
        avatar_url: googleUser.picture ?? null,
        joined_date: new Date().toISOString(),
      });

      user = { id, role: 'user' };
    }

    const accessToken = await signAccessToken({ sub: user.id, role: user.role });
    const refreshToken = generateToken();
    await storeRefreshToken(user.id, refreshToken);

    const res = NextResponse.redirect(`${appUrl}/`);
    setAuthCookies(res, accessToken, refreshToken);
    res.cookies.set('google_oauth_state', '', { maxAge: 0, path: '/' });
    return res;
  } catch (err) {
    console.error('[google/callback]', err);
    return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
  }
}
