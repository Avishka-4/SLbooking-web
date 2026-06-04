import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { uploadFileBuffer } from '@/lib/s3';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: { message: 'No file provided' } }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: { message: `File type not allowed: ${file.type}` } }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: { message: 'File too large (max 10 MB)' } }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const publicUrl = await uploadFileBuffer('message', buffer, file.type, file.name);

    return NextResponse.json({ public_url: publicUrl });
  } catch (err) {
    console.error('[POST /api/upload/message]', err);
    return NextResponse.json({ error: { message: 'Upload failed' } }, { status: 500 });
  }
}
