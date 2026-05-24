import { type NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/jwt';

// Routes that require a logged-in user
const AUTH_REQUIRED = [
  '/profile',
  '/create-listing',
  '/edit-listing',
  '/messages',
  '/ad-payment',
  '/ad-pricing',
];

// Routes that require admin role
const ADMIN_REQUIRED = ['/admin/dashboard'];

function isProtected(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const needsAuth  = isProtected(pathname, AUTH_REQUIRED);
  const needsAdmin = isProtected(pathname, ADMIN_REQUIRED);

  if (!needsAuth && !needsAdmin) {
    return NextResponse.next();
  }

  const token = request.cookies.get('slb_access')?.value;

  if (!token) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const payload = await verifyAccessToken(token);

    if (needsAdmin && payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
  } catch {
    // Token expired or invalid — redirect to login
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    loginUrl.searchParams.set('session_expired', '1');
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/).*)',
  ],
};
