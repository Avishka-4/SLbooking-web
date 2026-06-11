import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { verifyAccessToken } from '@/lib/jwt';

const AUTH_REQUIRED  = ['/profile', '/create-listing', '/edit-listing', '/messages', '/ad-payment', '/ad-pricing'];
const ADMIN_SECRET   = process.env.ADMIN_SECRET_PATH || 'slb-manage';
const ADMIN_REQUIRED = [`/${ADMIN_SECRET}/dashboard`];

function isProtected(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block direct /admin access — only rewritten paths (via ADMIN_SECRET_PATH) are allowed
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return new NextResponse(null, { status: 404 });
  }

  const needsAuth  = isProtected(pathname, AUTH_REQUIRED);
  const needsAdmin = isProtected(pathname, ADMIN_REQUIRED);

  if (!needsAuth && !needsAdmin) {
    return NextResponse.next({ request });
  }

  // Try custom JWT (slb_access) — required for admin role
  const accessToken = request.cookies.get('slb_access')?.value;
  if (accessToken) {
    try {
      const payload = await verifyAccessToken(accessToken);
      if (needsAdmin && payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url));
      }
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
        if (needsAdmin) {
          // Admin routes require slb_access JWT with admin role
          return NextResponse.redirect(new URL('/', request.url));
        }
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
