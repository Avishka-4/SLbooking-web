import { NextRequest, NextResponse } from 'next/server';
import { createRouteClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code  = searchParams.get('code');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  if (!code) return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);

  const captured: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
  const { client } = createRouteClient(request);

  // Override captured cookies from the shared helper
  // We need to capture them here for the redirect response
  const { createServerClient } = await import('@supabase/ssr');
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

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  const res = NextResponse.redirect(error ? `${appUrl}/login?error=oauth_failed` : `${appUrl}/`);
  captured.forEach(({ name, value, options }) => res.cookies.set(name, value, options as any));

  return res;
}
