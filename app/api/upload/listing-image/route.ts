import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAuth, unauthorized } from '@/lib/auth';
import { isS3Configured, uploadFileBuffer } from '@/lib/s3';

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const VIDEO_MAX_BYTES = 15 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const auth = await getAuth(request) ?? await getAdminAuth(request);
  if (!auth) return unauthorized();

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: { message: 'Amazon S3 listing media storage is not configured.' } },
      { status: 503 },
    );
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    file = form.get('file') as File | null;
  } catch {
    return NextResponse.json({ error: { message: 'Could not read form data' } }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: { message: 'No file provided' } }, { status: 400 });
  }

  const mime = file.type.toLowerCase();
  const type = IMAGE_TYPES.includes(mime) ? 'image'
    : VIDEO_TYPES.includes(mime) ? 'video'
    : null;

  if (!type) {
    return NextResponse.json(
      { error: { message: 'Only JPG, PNG, WebP, MP4, MOV and WebM listing media are allowed.' } },
      { status: 400 },
    );
  }

  const maxBytes = type === 'image' ? IMAGE_MAX_BYTES : VIDEO_MAX_BYTES;
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: { message: `File too large - max ${type === 'image' ? '8 MB' : '15 MB'}.` } },
      { status: 400 },
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const public_url = await uploadFileBuffer('listing', buffer, mime, file.name, auth.sub);

    return NextResponse.json({ public_url, type });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/listing-image]', msg);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
