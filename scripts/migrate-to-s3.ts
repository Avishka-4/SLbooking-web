/**
 * migrate-to-s3.ts
 *
 * One-time script to migrate all existing Supabase Storage URLs in the database
 * to Amazon S3. Runs safely: skips records already on S3, reports every action.
 *
 * Usage:
 *   node --env-file=.env.local --import tsx scripts/migrate-to-s3.ts
 *
 * Dry-run (no DB writes, no S3 uploads):
 *   DRY_RUN=true node --env-file=.env.local --import tsx scripts/migrate-to-s3.ts
 */

import { createClient } from '@supabase/supabase-js';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

/* ─── Config ──────────────────────────────────────────────────────────────── */
const DRY_RUN = process.env.DRY_RUN === 'true';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

const BUCKET = process.env.AWS_S3_BUCKET ?? 'slbooking-uploads';
const REGION = process.env.AWS_REGION ?? 'ap-south-1';

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
};

function isSupabaseStorageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.includes('.supabase.co/storage/') || url.includes('supabase.in/storage/');
}

function isAlreadyS3(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.includes('amazonaws.com') || url.includes(`${BUCKET}.s3.`);
}

function guessExt(url: string, contentType: string): string {
  // Try from URL first
  const fromUrl = url.split('?')[0].split('.').pop()?.toLowerCase();
  if (fromUrl && fromUrl.length <= 4 && /^[a-z0-9]+$/.test(fromUrl)) return fromUrl;
  // Fall back to MIME type
  return MIME_TO_EXT[contentType] ?? 'bin';
}

async function download(url: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const contentType = res.headers.get('content-type')?.split(';')[0].trim() ?? 'application/octet-stream';
  const buffer = Buffer.from(await res.arrayBuffer());
  return { buffer, contentType };
}

async function uploadToS3(buffer: Buffer, contentType: string, folder: string, ext: string): Promise<string> {
  const key = `${folder}/${randomUUID()}.${ext}`;
  if (!DRY_RUN) {
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }));
  }
  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

/* ─── Counters ────────────────────────────────────────────────────────────── */
let totalMigrated = 0;
let totalSkipped = 0;
let totalErrors = 0;

async function migrateUrl(url: string, folder: string): Promise<string | null> {
  if (!url) { totalSkipped++; return null; }
  if (isAlreadyS3(url)) { totalSkipped++; return null; }
  if (!isSupabaseStorageUrl(url)) { totalSkipped++; return null; }

  try {
    const { buffer, contentType } = await download(url);
    const ext = guessExt(url, contentType);
    const s3Url = await uploadToS3(buffer, contentType, folder, ext);
    totalMigrated++;
    console.log(`  ✅ ${url.slice(-60)}`);
    console.log(`     → ${s3Url}`);
    return s3Url;
  } catch (err) {
    totalErrors++;
    console.error(`  ❌ ${url.slice(-60)}`);
    console.error(`     ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/* ─── Migration tasks ─────────────────────────────────────────────────────── */
async function migrateListingImages() {
  console.log('\n📸  Listing images (listing_images.url)');
  const { data, error } = await supabase
    .from('listing_images')
    .select('id, url')
    .not('url', 'is', null);

  if (error) { console.error('  query error:', error.message); return; }
  console.log(`  Found ${data?.length ?? 0} rows`);

  for (const row of data ?? []) {
    const newUrl = await migrateUrl(row.url, 'listings');
    if (newUrl && !DRY_RUN) {
      await supabase.from('listing_images').update({ url: newUrl }).eq('id', row.id);
    }
  }
}

async function migrateAvatars() {
  console.log('\n👤  Profile avatars (profiles.avatar_url)');
  const { data, error } = await supabase
    .from('profiles')
    .select('id, avatar_url')
    .not('avatar_url', 'is', null);

  if (error) { console.error('  query error:', error.message); return; }
  console.log(`  Found ${data?.length ?? 0} rows`);

  for (const row of data ?? []) {
    const newUrl = await migrateUrl(row.avatar_url, 'avatars');
    if (newUrl && !DRY_RUN) {
      await supabase.from('profiles').update({ avatar_url: newUrl }).eq('id', row.id);
    }
  }
}

async function migratePaymentSlips() {
  console.log('\n💳  Payment slips (payments.slip_url)');
  const { data, error } = await supabase
    .from('payments')
    .select('id, slip_url')
    .not('slip_url', 'is', null);

  if (error) { console.error('  query error:', error.message); return; }
  console.log(`  Found ${data?.length ?? 0} rows`);

  for (const row of data ?? []) {
    const newUrl = await migrateUrl(row.slip_url, 'payment_slips');
    if (newUrl && !DRY_RUN) {
      await supabase.from('payments').update({ slip_url: newUrl }).eq('id', row.id);
    }
  }
}

async function migrateMessageAttachments() {
  console.log('\n💬  Message attachments (messages.attachment_url)');
  const { data, error } = await supabase
    .from('messages')
    .select('id, attachment_url')
    .not('attachment_url', 'is', null);

  if (error) { console.error('  query error:', error.message); return; }
  console.log(`  Found ${data?.length ?? 0} rows`);

  for (const row of data ?? []) {
    const newUrl = await migrateUrl(row.attachment_url, 'messages');
    if (newUrl && !DRY_RUN) {
      await supabase.from('messages').update({ attachment_url: newUrl }).eq('id', row.id);
    }
  }
}

async function migrateListingVideos() {
  // Some listing categories store a video_url directly on the listing
  console.log('\n🎬  Listing videos (listings.video_url)');
  const { data, error } = await supabase
    .from('listings')
    .select('id, video_url')
    .not('video_url', 'is', null);

  if (error) {
    // Column may not exist — that's fine
    console.log('  (column not found or no data — skipping)');
    return;
  }
  console.log(`  Found ${data?.length ?? 0} rows`);

  for (const row of data ?? []) {
    const newUrl = await migrateUrl((row as any).video_url, 'videos');
    if (newUrl && !DRY_RUN) {
      await supabase.from('listings').update({ video_url: newUrl }).eq('id', row.id);
    }
  }
}

/* ─── Main ────────────────────────────────────────────────────────────────── */
async function main() {
  console.log('════════════════════════════════════════════');
  console.log('  SLbooking  →  S3 Media Migration');
  console.log(`  Bucket : ${BUCKET}  (${REGION})`);
  console.log(`  Mode   : ${DRY_RUN ? '🔍 DRY RUN  (no writes)' : '🚀 LIVE'}`);
  console.log('════════════════════════════════════════════');

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('\n❌  Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
  }
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error('\n❌  Missing AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY in .env.local');
    process.exit(1);
  }

  await migrateListingImages();
  await migrateAvatars();
  await migratePaymentSlips();
  await migrateMessageAttachments();
  await migrateListingVideos();

  console.log('\n════════════════════════════════════════════');
  console.log(`  Migrated : ${totalMigrated}`);
  console.log(`  Skipped  : ${totalSkipped}  (already S3, null, or non-Supabase)`);
  console.log(`  Errors   : ${totalErrors}`);
  if (DRY_RUN) console.log('\n  ⚠️  DRY RUN — no files uploaded, no DB rows updated.');
  console.log('════════════════════════════════════════════\n');

  if (totalErrors > 0) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
