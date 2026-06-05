import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { uploadToStorage, supabase } from '@/lib/supabase';

const ALLOWED_IMAGES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEOS = ['video/mp4', 'video/quicktime', 'video/webm'];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!supabase) {
    return NextResponse.json(
      { error: { message: 'Storage not configured — add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local' } },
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
  const isImage = ALLOWED_IMAGES.includes(mime);
  const isVideo = ALLOWED_VIDEOS.includes(mime);

  if (!isImage && !isVideo) {
    return NextResponse.json({ error: { message: `File type not allowed: ${file.type}` } }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: { message: 'File too large — max 5 MB.' } }, { status: 400 });
  }

  try {
    const buffer     = Buffer.from(await file.arrayBuffer());
    const public_url = await uploadToStorage('stories', buffer, mime, file.name);

    return NextResponse.json({
      public_url,
      type: isImage ? 'image' : 'video',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/upload/story-media]', msg);
    return NextResponse.json({ error: { message: msg || 'Upload failed' } }, { status: 500 });
  }
}
