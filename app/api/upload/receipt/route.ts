import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { isS3Configured, uploadFileBuffer } from '@/lib/s3';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: { message: 'Amazon S3 receipt storage is not configured.' } },
      { status: 503 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('receipt') as File | null;

    if (!file) {
      return NextResponse.json({ error: { message: 'No receipt file provided' } }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: { message: 'File too large. Maximum is 5 MB.' } }, { status: 400 });
    }

    const mime = (file.type || 'image/jpeg').toLowerCase();
    if (!ALLOWED_TYPES.includes(mime)) {
      return NextResponse.json(
        { error: { message: 'Invalid file type. Upload JPG, PNG, WebP, or PDF.' } },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await uploadFileBuffer('payment_slip', buffer, mime, file.name, auth.sub);
    return NextResponse.json({ url });
  } catch (err) {
    console.error('[POST /api/upload/receipt]', err);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
