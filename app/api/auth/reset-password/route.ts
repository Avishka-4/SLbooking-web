import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email?: string };
    const email = body.email?.toLowerCase().trim();
    if (!email) {
      return NextResponse.json(
        { error: { message: 'Email is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => request.cookies.getAll(), setAll: () => {} } },
    );

    // Supabase sends the reset email — always return 202 to avoid leaking existence
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/forgot-password?step=reset`,
    });

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    console.error('[reset-password]', err);
    return NextResponse.json({ error: { message: 'Request failed' } }, { status: 500 });
  }
}
