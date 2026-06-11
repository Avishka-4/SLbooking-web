import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { verifyAccessToken } from '@/lib/jwt';

const AUTH_REQUIRED  = ['/profile', '/create-listing', '/edit-listing', '/messages', '/ad-payment', '/ad-pricing'];
const ADMIN_REQUIRED = ['/slbk-portal-9x2m/dashboard'];

function isProtected(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const needsAuth  = isProtected(pathname, AUTH_REQUIRED);
  const needsAdmin = isProtected(pathname, ADMIN_REQUIRED);

  if (!needsAuth && !needsAdmin) {
    return NextResponse.next({ request });
  }

  // Admin routes: verify the slba_access (admin-only) cookie
  if (needsAdmin) {
    const adminToken = request.cookies.get('slba_access')?.value;
    if (adminToken) {
      try {
        const payload = await verifyAccessToken(adminToken);
        if (payload.role === 'admin') return NextResponse.next({ request });
      } catch {}
    }
    return NextResponse.redirect(new URL('/slbk-portal-9x2m', request.url));
  }

  // Regular auth routes: verify slb_access (user) cookie
  const accessToken = request.cookies.get('slb_access')?.value;
  if (accessToken) {
    try {
      await verifyAccessToken(accessToken);
      return NextResponse.next({ request });
    } catch {}
  }

  // Fall back to Supabase session for regular auth routes
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    const captured: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => captured.push(...list),
      },
    });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const res = NextResponse.next({ request });
        captured.forEach(({ name, value, options }) => res.cookies.set(name, value, options as any));
        return res;
      }
    } catch {}
  }

  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)', '/api/auth/me'],
};
