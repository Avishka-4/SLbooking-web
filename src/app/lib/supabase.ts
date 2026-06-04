import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

const g = globalThis as typeof globalThis & { _supabase?: ReturnType<typeof createClient> | null };

function buildClient(): ReturnType<typeof createClient> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (g._supabase) return g._supabase;
  try {
    g._supabase = createClient(url, key, { auth: { persistSession: false } });
    return g._supabase;
  } catch {
    return null;
  }
}

export const supabase = buildClient() as ReturnType<typeof createClient>;

const STORAGE_BUCKET = 'uploads';

/**
 * Upload a buffer to Supabase Storage.
 * Auto-creates the 'uploads' bucket if it doesn't exist.
 * Returns the public URL of the uploaded file.
 */
export async function uploadToStorage(
  folder: string,
  buffer: Buffer,
  contentType: string,
  originalFilename: string,
): Promise<string> {
  const sb = buildClient();
  if (!sb) throw new Error('Supabase is not configured');

  // Create bucket if needed (ignore "already exists" errors)
  await sb.storage
    .createBucket(STORAGE_BUCKET, { public: true, fileSizeLimit: 52428800 })
    .catch(() => {/* already exists — fine */});

  const ext = originalFilename.split('.').pop()?.toLowerCase() ?? 'bin';
  const path = `${folder}/${randomUUID()}.${ext}`;

  const { error } = await sb.storage
    .from(STORAGE_BUCKET)
    .upload(path, buffer, { contentType, upsert: false });

  if (error) throw new Error(`Supabase Storage upload failed: ${error.message}`);

  const { data: { publicUrl } } = sb.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);

  return publicUrl;
}
