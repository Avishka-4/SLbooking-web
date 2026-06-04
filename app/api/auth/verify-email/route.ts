import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized } from '@/app/lib/auth';
import { generateOTP, hashToken } from '@/app/lib/tokens';
import { sendVerificationEmail } from '@/app/lib/mailer';

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data: user } = await db
      .from('users')
      .select('email, is_verified, profiles(name)')
      .eq('id', auth.sub)
      .maybeSingle();

    if (!user) return unauthorized();

    if (user.is_verified) {
      return NextResponse.json(
        { error: { message: 'Email is already verified', code: 'ALREADY_VERIFIED' } },
        { status: 409 },
      );
    }

    // Invalidate any existing unused tokens
    await db
      .from('email_verification_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('user_id', auth.sub)
      .is('used_at', null);

    const otp = generateOTP();
    const name = (user.profiles as any)?.name ?? '';

    await db.from('email_verification_tokens').insert({
      user_id: auth.sub,
      otp_hash: hashToken(otp),
      expires_at: new Date(Date.now() + 15 * 60_000).toISOString(),
    });

    await sendVerificationEmail(user.email, name, otp);

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    console.error('[verify-email]', err);
    return NextResponse.json({ error: { message: 'Failed to send verification code' } }, { status: 500 });
  }
}
