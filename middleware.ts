import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { verifyAccessToken } from '@/lib/jwt';

const AUTH_REQUIRED = ['/profile', '/create-listing', '/edit-listing', '/messages', '/ad-payment', '/ad-pricing'];

function isProtected(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block direct /admin access — must use the secret path
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return new NextResponse(null, { status: 404 });
  }

  // Runtime admin path rewrite — reads env var per-request (not build-time)
  const adminSecret = process.env.ADMIN_SECRET_PATH || 'slb-manage';
  const isAdminLogin    = pathname === `/${adminSecret}`;
  const isAdminDashboard = pathname.startsWith(`/${adminSecret}/`);

  if (isAdminLogin || isAdminDashboard) {
    if (isAdminDashboard) {
      // Dashboard requires valid admin JWT
      const accessToken = request.cookies.get('slb_access')?.value;
      if (accessToken) {
        try {
          const payload = await verifyAccessToken(accessToken);
          if (payload.role !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url));
          }
        } catch {
          return NextResponse.redirect(new URL(`/${adminSecret}`, request.url));
        }
      } else {
        return NextResponse.redirect(new URL(`/${adminSecret}`, request.url));
      }
    }
    // Rewrite secret path → /admin internals
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(`/${adminSecret}`, '/admin');
    return NextResponse.rewrite(url);
  }

  // Regular auth routes
  const needsAuth = isProtected(pathname, AUTH_REQUIRED);
  if (!needsAuth) return NextResponse.next({ request });

  // Try custom JWT (slb_access)
  const accessToken = request.cookies.get('slb_access')?.value;
  if (accessToken) {
    try {
      await verifyAccessToken(accessToken);
      return NextResponse.next({ request });
    } catch {}
  }

  // Fall back to Supabase session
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
