import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/app/lib/supabase';
import { sendPasswordResetEmail } from '@/app/lib/mailer';
import { clearAuthCookies } from '@/app/lib/tokens';
import { createPasswordResetService, createPasswordResetStore, PasswordResetError } from '@/app/lib/passwordReset';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const service = createPasswordResetService(createPasswordResetStore(supabase), sendPasswordResetEmail);
    await service.confirm(body?.token, body?.password);
    const response = NextResponse.json({ ok: true });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    if (error instanceof PasswordResetError) {
      return NextResponse.json({ error: { message: error.message, code: error.code } }, { status: error.status });
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: { message: 'Invalid request body.', code: 'VALIDATION_ERROR' } }, { status: 400 });
    }
    console.error('[password-reset] Request failed', { code: (error as { code?: string })?.code });
    return NextResponse.json({ error: { message: 'Password reset is temporarily unavailable. Please try again later.', code: 'RESET_UNAVAILABLE' } }, { status: 503 });
  }
}
