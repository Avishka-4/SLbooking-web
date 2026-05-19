import { type NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken, type JwtPayload } from './jwt';

export async function getAuth(request: NextRequest): Promise<JwtPayload | null> {
  const token = request.cookies.get('slb_access')?.value;
  if (!token) return null;
  try {
    return await verifyAccessToken(token);
  } catch {
    return null;
  }
}

export function unauthorized(message = 'Not authenticated'): NextResponse {
  return NextResponse.json({ error: { message, code: 'UNAUTHORIZED' } }, { status: 401 });
}

export function forbidden(message = 'Forbidden'): NextResponse {
  return NextResponse.json({ error: { message, code: 'FORBIDDEN' } }, { status: 403 });
}
