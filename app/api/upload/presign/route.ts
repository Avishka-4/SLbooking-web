import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAuth, unauthorized } from '@/lib/auth';
import { createPresignedUpload } from '@/lib/s3';

const ALLOWED_CONTEXTS = ['listing', 'avatar', 'document', 'payment_slip', 'message'] as const;
type Context = (typeof ALLOWED_CONTEXTS)[number];

export async function POST(request: NextRequest) {
  const auth = await getAuth(request) ?? await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      filename?: string;
      contentType?: string;
      context?: string;
    };

    const { filename, contentType, context } = body;
    if (!filename || !contentType || !context) {
      return NextResponse.json(
        { error: { message: 'filename, contentType, and context are required' } },
        { status: 400 },
      );
    }
    if (!ALLOWED_CONTEXTS.includes(context as Context)) {
      return NextResponse.json(
        { error: { message: `context must be one of: ${ALLOWED_CONTEXTS.join(', ')}` } },
        { status: 400 },
      );
    }

    const result = await createPresignedUpload(context as Context, contentType, filename, auth.sub);
    return NextResponse.json({
      upload_url: result.uploadUrl,
      public_url: result.publicUrl,
      key: result.key,
      expires_in: 300,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Presign failed';
    return NextResponse.json({ error: { message } }, { status: 400 });
  }
}
