import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getAuth, unauthorized } from '@/lib/auth';

const ALLOWED  = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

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
    return NextResponse.json({ error: { message: 'Only JPG, PNG, WebP and GIF images are allowed.' } }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: { message: 'File too large — max 2 MB.' } }, { status: 400 });
  }

  try {
    const buffer   = Buffer.from(await file.arrayBuffer());
    const ext      = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
    const filename = `${auth.sub}-${randomUUID()}.${ext}`;
    const dir      = path.join(process.cwd(), 'public', 'uploads', 'avatars');

    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);

    return NextResponse.json({ public_url: `/uploads/avatars/${filename}` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/avatar]', msg);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
