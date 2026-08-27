import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAuth, unauthorized } from '@/lib/auth';
import { isS3Configured, uploadFileBuffer } from '@/lib/s3';

const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const auth = await getAuth(request) ?? await getAdminAuth(request);
  if (!auth) return unauthorized();

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: { message: 'Amazon S3 message storage is not configured.' } },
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
    return NextResponse.json({ error: { message: `File type not allowed: ${file.type}` } }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: { message: 'File too large (max 10 MB)' } }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const public_url = await uploadFileBuffer('message', buffer, file.type.toLowerCase(), file.name, auth.sub);
    return NextResponse.json({ public_url });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/message]', msg);
    return NextResponse.json({ error: { message: msg || 'Upload failed' } }, { status: 500 });
  }
}
