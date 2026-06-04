import { NextRequest, NextResponse } from 'next/server';
import { getAuth, unauthorized } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
const BUCKET = 'uploads';

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const formData = await request.formData();
    const file = formData.get('receipt') as File | null;

    if (!file) {
      return NextResponse.json({ error: { message: 'No receipt file provided' } }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: { message: 'File too large. Maximum is 5 MB.' } }, { status: 400 });
    }

    const mime = (file.type || 'image/jpeg').toLowerCase();
    if (!ALLOWED_TYPES.includes(mime)) {
      return NextResponse.json(
        { error: { message: 'Invalid file type. Upload JPG, PNG, or PDF.' } },
        { status: 400 },
      );
    }

    const buffer  = Buffer.from(await file.arrayBuffer());
    const ext     = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
    const uid     = randomUUID();
    const storagePath = `receipts/${uid}.${ext}`;

    // ── Try Supabase Storage ────────────────────────────────────────────────
    if (supabase) {
      try {
        await supabase.storage.createBucket(BUCKET, {
          public: true,
          fileSizeLimit: 10485760,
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

        console.warn('[receipt] Supabase Storage upload error:', uploadErr.message);
      } catch (sbErr) {
        console.warn('[receipt] Supabase Storage threw:', sbErr);
      }
    }

    // ── Local filesystem fallback (always works in dev) ───────────────────
    const dir      = path.join(process.cwd(), 'public', 'uploads', 'receipts');
    const filename = `${uid}.${ext}`;
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
    return NextResponse.json({ url: `/uploads/receipts/${filename}` });

  } catch (err) {
    console.error('[POST /api/upload/receipt]', err);
    return NextResponse.json({ error: { message: 'Upload failed. Please try again.' } }, { status: 500 });
  }
}
