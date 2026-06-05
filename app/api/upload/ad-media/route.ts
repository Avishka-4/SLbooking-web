import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getAuth, unauthorized } from '@/lib/auth';

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/avi', 'video/msvideo'];

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  let file: File | null = null;
  try {
    const form = await request.formData();
    file = form.get('file') as File | null;
  } catch (e) {
    return NextResponse.json({ error: { message: 'Could not read form data' } }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: { message: 'No file provided' } }, { status: 400 });
  }

  const mime = (file.type || 'image/jpeg').toLowerCase();
  const isImage = IMAGE_TYPES.some(t => mime.includes(t.split('/')[1])) || mime.startsWith('image/');
  const isVideo = VIDEO_TYPES.some(t => mime.includes(t.split('/')[1])) || mime.startsWith('video/');

  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: { message: 'Unsupported file type. Use JPG/PNG for posters or MP4/MOV for videos.' } },
      { status: 400 },
    );
  }

  const maxBytes = isImage ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: { message: `File too large. Max ${isImage ? '5 MB' : '50 MB'}.` } },
      { status: 400 },
    );
  }

  try {
    const buffer   = Buffer.from(await file.arrayBuffer());
    const ext      = (file.name.split('.').pop() ?? (isImage ? 'jpg' : 'mp4')).toLowerCase();
    const filename = `${randomUUID()}.${ext}`;
    const dir      = path.join(process.cwd(), 'public', 'uploads', 'ads');

    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);

    return NextResponse.json({ url: `/uploads/ads/${filename}` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/ad-media]', msg);
    return NextResponse.json({ error: { message: msg || 'Upload failed' } }, { status: 500 });
  }
}
