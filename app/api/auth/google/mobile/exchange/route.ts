import { NextRequest } from 'next/server';
import { exchangeMobileGoogleCode } from '@/app/lib/mobileGoogleOAuth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return exchangeMobileGoogleCode(request);
}
