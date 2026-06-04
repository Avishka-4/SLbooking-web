import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { password?: string };
    const { password } = body;

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: { message: 'Password must be at least 8 characters', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const captured: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (list) => captured.push(...list),
        },
      },
    );

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      return NextResponse.json(
        { error: { message: 'This reset link is invalid or has expired.', code: 'INVALID_TOKEN' } },
        { status: 400 },
      );
    }

    const res = NextResponse.json({ ok: true });
    captured.forEach(({ name, value, options }) => res.cookies.set(name, value, options as any));
    return res;
  } catch (err) {
    console.error('[reset-password/confirm]', err);
    return NextResponse.json({ error: { message: 'Password reset failed' } }, { status: 500 });
  }
}
