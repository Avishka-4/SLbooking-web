import { NextRequest } from 'next/server';
import { startMobileGoogleOAuth } from '@/app/lib/mobileGoogleOAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return startMobileGoogleOAuth(request);
}
