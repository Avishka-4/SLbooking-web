import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { isS3Configured, uploadFileBuffer } from '@/lib/s3';

const ALLOWED  = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: { message: 'Amazon S3 avatar storage is not configured.' } },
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
  if (!ALLOWED.includes(file.type.toLowerCase())) {
    return NextResponse.json({ error: { message: 'Only JPG, PNG, WebP and GIF images are allowed.' } }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: { message: 'File too large — max 2 MB.' } }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const public_url = await uploadFileBuffer('avatar', buffer, file.type.toLowerCase(), file.name, auth.sub);
    return NextResponse.json({ public_url });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/avatar]', msg);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
