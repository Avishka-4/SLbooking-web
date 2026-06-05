import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getAuth, unauthorized } from '@/lib/auth';

const ALLOWED  = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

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
    return NextResponse.json({ error: { message: 'Only JPG, PNG and WebP images are allowed.' } }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: { message: 'File too large — max 8 MB.' } }, { status: 400 });
  }

  try {
    const buffer   = Buffer.from(await file.arrayBuffer());
    const ext      = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
    const filename = `${randomUUID()}.${ext}`;
    const dir      = path.join(process.cwd(), 'public', 'uploads', 'listings');

    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);

    return NextResponse.json({ public_url: `/uploads/listings/${filename}` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/listing-image]', msg);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
