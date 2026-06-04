import { NextRequest, NextResponse } from 'next/server';
import { supabase as adminSupabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/mailer';

// Supabase handles email verification via its own link.
// This endpoint supports the legacy OTP code flow if still in use.
export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as { code?: string };
    const code = body.code?.trim();

    if (!code || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: { message: 'A 6-digit verification code is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { hashToken } = await import('@/lib/tokens');

    const { data: tokenRow } = await adminSupabase
      .from('email_verification_tokens')
      .select('id')
      .eq('user_id', auth.sub)
      .eq('otp_hash', hashToken(code))
      .is('used_at', null)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (!tokenRow) {
      return NextResponse.json(
        { error: { message: 'Invalid or expired code. Please request a new one.', code: 'INVALID_CODE' } },
        { status: 400 },
      );
    }

    await adminSupabase.rpc('confirm_email_verification', {
      p_user_id: auth.sub,
      p_token_id: tokenRow.id,
    });

    const { data: u } = await adminSupabase
      .from('users')
      .select('email, profiles(name)')
      .eq('id', auth.sub)
      .maybeSingle();

    if (u) {
      const name = (u.profiles as any)?.name ?? '';
      sendWelcomeEmail(u.email, name).catch((err) => {
        console.error('[verify-email/confirm] welcome email failed:', err);
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[verify-email/confirm]', err);
    return NextResponse.json({ error: { message: 'Verification failed' } }, { status: 500 });
  }
}
