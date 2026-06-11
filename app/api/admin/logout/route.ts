import { NextResponse } from 'next/server';
import { clearAdminAuthCookie } from '@/app/lib/tokens';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearAdminAuthCookie(res);
  return res;
}
