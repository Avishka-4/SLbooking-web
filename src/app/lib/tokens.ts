import { createHash, randomBytes } from 'crypto';
import { type NextResponse } from 'next/server';
import { db } from './db';

const REFRESH_DAYS = 30;

export function generateToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export async function storeRefreshToken(userId: string, rawToken: string): Promise<void> {
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 86_400_000);
  await db.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, hashToken(rawToken), expiresAt],
  );
}

export async function verifyAndRotateRefreshToken(rawToken: string): Promise<string | null> {
  const hash = hashToken(rawToken);
  const { rows } = await db.query<{ user_id: string; expires_at: Date }>(
    'DELETE FROM refresh_tokens WHERE token_hash = $1 RETURNING user_id, expires_at',
    [hash],
  );
  if (!rows.length || rows[0].expires_at < new Date()) return null;
  return rows[0].user_id;
}

export async function revokeUserRefreshTokens(userId: string): Promise<void> {
  await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
}

const BASE_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken: string): void {
  res.cookies.set('slb_access', accessToken, { ...BASE_COOKIE, maxAge: 15 * 60 });
  res.cookies.set('slb_refresh', refreshToken, { ...BASE_COOKIE, maxAge: REFRESH_DAYS * 86_400 });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set('slb_access', '', { ...BASE_COOKIE, maxAge: 0 });
  res.cookies.set('slb_refresh', '', { ...BASE_COOKIE, maxAge: 0 });
}
