import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/avi', 'video/msvideo'];
const BUCKET = 'uploads';

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: { message: 'No file provided' } }, { status: 400 });
    }

    const mime = (file.type || 'image/jpeg').toLowerCase();
    const isImage = IMAGE_TYPES.includes(mime);
    const isVideo = VIDEO_TYPES.includes(mime);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: { message: 'Unsupported type. Use JPG/PNG for posters or MP4/MOV/AVI for videos.' } },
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

    const buffer  = Buffer.from(await file.arrayBuffer());
    const ext     = (file.name.split('.').pop() ?? (isImage ? 'jpg' : 'mp4')).toLowerCase();
    const uid     = randomUUID();
    const storagePath = `ads/${uid}.${ext}`;

    // ── Try Supabase Storage ────────────────────────────────────────────────
    if (supabase) {
      try {
        // createBucket returns { data, error } — never throws. Ignore "already exists".
        await supabase.storage.createBucket(BUCKET, {
          public: true,
          fileSizeLimit: 52428800,
        });

        const { error: uploadErr } = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, buffer, { contentType: mime, upsert: true });

        if (!uploadErr) {
          const { data: { publicUrl } } = supabase.storage
            .from(BUCKET)
            .getPublicUrl(storagePath);
          return NextResponse.json({ url: publicUrl });
        }

        console.warn('[ad-media] Supabase Storage upload error:', uploadErr.message);
      } catch (sbErr) {
        console.warn('[ad-media] Supabase Storage threw:', sbErr);
      }
    }

    // ── Local filesystem fallback (always works in dev) ───────────────────
    const dir      = path.join(process.cwd(), 'public', 'uploads', 'ads');
    const filename = `${uid}.${ext}`;
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
    return NextResponse.json({ url: `/uploads/ads/${filename}` });

  } catch (err) {
    console.error('[POST /api/upload/ad-media]', err);
    return NextResponse.json(
      { error: { message: err instanceof Error ? err.message : 'Upload failed' } },
      { status: 500 },
    );
  }
}
