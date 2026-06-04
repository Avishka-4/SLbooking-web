import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Supabase handles token refresh automatically via middleware.
// This endpoint exists for backward-compat with the AuthContext.
export async function POST(request: NextRequest) {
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

  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) {
    // Return 200 with ok:false so callers can react without retrying on a 401 loop
    return NextResponse.json({ ok: false, reason: 'no_session' });
  }

  const res = NextResponse.json({ ok: true });
  captured.forEach(({ name, value, options }) => res.cookies.set(name, value, options as any));
  return res;
}
