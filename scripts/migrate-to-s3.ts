/**
 * Copy existing Supabase Storage/local media to S3 and update database URLs.
 * Existing source files are retained as a rollback backup.
 *
 * Dry run: npm run migrate:s3:dry
 * Apply:   npm run migrate:s3
 */
import { createClient } from '@supabase/supabase-js';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { readFile } from 'fs/promises';
import path from 'path';

const APPLY = process.argv.includes('--apply');
const BUCKET = process.env.AWS_S3_BUCKET ?? '';
const REGION = process.env.AWS_REGION ?? 'ap-south-1';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  { auth: { persistSession: false } },
);

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
  },
});

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  pdf: 'application/pdf', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
};

const migratedUrls = new Map<string, string>();
let uploaded = 0;
let relinked = 0;
let updated = 0;
let skipped = 0;
let errors = 0;

function mediaUrl(key: string): string {
  return `/api/media?key=${encodeURIComponent(key)}`;
}

function isDeliveryUrl(url: string): boolean {
  return url.startsWith('/api/media?key=');
}

function isSupabaseUrl(url: string): boolean {
  return url.includes('.supabase.co/storage/') || url.includes('.supabase.in/storage/');
}

function isLocalUpload(url: string): boolean {
  return url.startsWith('/uploads/');
}

function extensionFromUrl(url: string, contentType = ''): string {
  const pathname = url.startsWith('http') ? new URL(url).pathname : url.split('?')[0];
  const ext = pathname.split('.').pop()?.toLowerCase() ?? '';
  if (/^[a-z0-9]{1,8}$/.test(ext)) return ext;
  return Object.entries(MIME_BY_EXT).find(([, mime]) => mime === contentType)?.[0] ?? 'bin';
}

function contentTypeFromUrl(url: string): string {
  return MIME_BY_EXT[extensionFromUrl(url)] ?? 'application/octet-stream';
}

function newKey(folder: string, url: string, ownerId?: string): string {
  const owner = ownerId && /^[0-9a-f-]{36}$/i.test(ownerId) ? `/${ownerId}` : '';
  return `${folder}${owner}/${randomUUID()}.${extensionFromUrl(url)}`;
}

function configuredS3Key(url: string): string | null {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    const parts = parsed.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (hostname === `${BUCKET}.s3.${REGION}.amazonaws.com` || hostname === `${BUCKET}.s3.amazonaws.com`) {
      return parts.join('/');
    }
    if (hostname.startsWith('s3.') && parts[0] === BUCKET) return parts.slice(1).join('/');
  } catch {}
  return null;
}

async function loadSource(url: string): Promise<{ body: Buffer; contentType: string }> {
  if (isLocalUpload(url)) {
    const publicRoot = path.resolve(process.cwd(), 'public');
    const localPath = path.resolve(publicRoot, url.replace(/^\/+/, ''));
    if (!localPath.startsWith(`${publicRoot}${path.sep}`)) throw new Error('Unsafe local media path');
    return { body: await readFile(localPath), contentType: contentTypeFromUrl(url) };
  }

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`);
  const contentType = response.headers.get('content-type')?.split(';')[0] || contentTypeFromUrl(url);
  return { body: Buffer.from(await response.arrayBuffer()), contentType };
}

async function migrateUrl(url: string | null, folder: string, ownerId?: string): Promise<string | null> {
  if (!url) return null;
  const alreadyMigrated = migratedUrls.get(url);
  if (alreadyMigrated) return alreadyMigrated;
  if (isDeliveryUrl(url)) { skipped++; return null; }

  const existingKey = configuredS3Key(url);
  if (existingKey) {
    const nextUrl = mediaUrl(existingKey);
    migratedUrls.set(url, nextUrl);
    relinked++;
    return nextUrl;
  }

  if (!isSupabaseUrl(url) && !isLocalUpload(url)) {
    skipped++;
    return null;
  }

  try {
    const key = newKey(folder, url, ownerId);
    const { body, contentType } = await loadSource(url);
    if (APPLY) {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
      }));
    }
    const nextUrl = mediaUrl(key);
    migratedUrls.set(url, nextUrl);
    uploaded++;
    return nextUrl;
  } catch (error) {
    errors++;
    console.error(`  ERROR: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

async function updateRow(table: string, id: string, values: Record<string, unknown>) {
  if (!APPLY) { updated++; return; }
  const { error } = await supabase.from(table).update(values).eq('id', id);
  if (error) {
    errors++;
    console.error(`  ERROR updating ${table}: ${error.message}`);
    return;
  }
  updated++;
}

async function migrateSimpleColumn(
  table: string,
  column: string,
  folder: string,
  ownerColumn?: string,
) {
  console.log(`- ${table}.${column}`);
  const fields = ['id', column, ownerColumn].filter(Boolean).join(', ');
  const { data, error } = await supabase.from(table).select(fields).not(column, 'is', null);
  if (error) { errors++; console.error(`  ERROR querying ${table}: ${error.message}`); return; }

  for (const rawRow of data ?? []) {
    const row = rawRow as unknown as Record<string, string | null>;
    const current = row[column];
    const next = await migrateUrl(current, folder, ownerColumn ? row[ownerColumn] ?? undefined : undefined);
    if (next) await updateRow(table, row.id!, { [column]: next });
  }
}

async function migrateStories() {
  console.log('- stories.media_urls and stories.author_avatar');
  const { data, error } = await supabase
    .from('stories')
    .select('id, user_id, author_avatar, media_urls');
  if (error) { errors++; console.error(`  ERROR querying stories: ${error.message}`); return; }

  for (const rawStory of data ?? []) {
    const story = rawStory as unknown as {
      id: string;
      user_id: string;
      author_avatar: string | null;
      media_urls: Array<{ url: string; type: string }> | null;
    };
    const values: Record<string, unknown> = {};
    const avatar = await migrateUrl(story.author_avatar, 'avatars', story.user_id);
    if (avatar) values.author_avatar = avatar;

    let mediaChanged = false;
    const media = [];
    for (const item of Array.isArray(story.media_urls) ? story.media_urls : []) {
      const next = await migrateUrl(item.url, 'stories', story.user_id);
      media.push(next ? { ...item, url: next } : item);
      if (next) mediaChanged = true;
    }
    if (mediaChanged) values.media_urls = media;
    if (Object.keys(values).length > 0) await updateRow('stories', story.id, values);
  }
}

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase environment variables are missing');
  }
  if (!BUCKET || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error('Amazon S3 environment variables are missing');
  }

  console.log(`SLbooking media migration to S3 (${APPLY ? 'APPLY' : 'DRY RUN'})`);
  await migrateSimpleColumn('listing_images', 'url', 'listings');
  await migrateSimpleColumn('profiles', 'avatar_url', 'avatars', 'id');
  await migrateSimpleColumn('payments', 'slip_url', 'payment_slips', 'user_id');
  await migrateSimpleColumn('messages', 'attachment_url', 'messages', 'sender_id');
  await migrateStories();
  await migrateSimpleColumn('sponsored_ads', 'image_url', 'ads', 'user_id');
  await migrateSimpleColumn('sponsored_ads', 'slip_url', 'payment_slips', 'user_id');

  console.log(JSON.stringify({ uploaded, relinked, database_updates: updated, skipped, errors }));
  if (!APPLY) console.log('Dry run only: no S3 objects or database rows were changed.');
  if (errors > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
