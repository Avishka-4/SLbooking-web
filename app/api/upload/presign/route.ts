import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAuth, unauthorized } from '@/lib/auth';
import { createPresignedUpload } from '@/lib/s3';

const ALLOWED_CONTEXTS = ['listing', 'avatar', 'document', 'payment_slip', 'message'] as const;
type Context = (typeof ALLOWED_CONTEXTS)[number];
const LISTING_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const LISTING_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const LISTING_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const LISTING_VIDEO_MAX_BYTES = 15 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const auth = await getAuth(request) ?? await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      filename?: string;
      contentType?: string;
      context?: string;
      size?: number;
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

    if (context === 'listing') {
      const isImage = LISTING_IMAGE_TYPES.includes(contentType);
      const isVideo = LISTING_VIDEO_TYPES.includes(contentType);
      if (!isImage && !isVideo) {
        return NextResponse.json(
          { error: { message: 'Only JPG, PNG, WebP, MP4, MOV and WebM listing media are allowed.' } },
          { status: 400 },
        );
      }
      if (typeof body.size !== 'number' || !Number.isSafeInteger(body.size) || body.size <= 0) {
        return NextResponse.json(
          { error: { message: 'A valid media file size is required.' } },
          { status: 400 },
        );
      }

      const maxBytes = isVideo ? LISTING_VIDEO_MAX_BYTES : LISTING_IMAGE_MAX_BYTES;
      if (Number(body.size) > maxBytes) {
        return NextResponse.json(
          { error: { message: `File too large - max ${isVideo ? '15 MB' : '8 MB'}.` } },
          { status: 400 },
        );
      }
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
