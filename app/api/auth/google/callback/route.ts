import { NextRequest, NextResponse } from 'next/server';

// OAuth is now handled by Supabase — the callback goes to /auth/callback.
// This route exists only to redirect any stale bookmarks.
export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  if (code) {
    return NextResponse.redirect(`${appUrl}/auth/callback?code=${code}`);
  }
  return NextResponse.redirect(`${appUrl}/login?error=google_failed`);
}
