import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

export const s3 = new S3Client({
  region: process.env.AWS_REGION ?? 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
  },
});

export const BUCKET = process.env.AWS_S3_BUCKET ?? 'slbooking-uploads';
export const REGION = process.env.AWS_REGION ?? 'ap-south-1';

const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf',
  'video/mp4', 'video/quicktime', 'video/webm',
];

export type MediaContext =
  | 'listing'
  | 'story'
  | 'avatar'
  | 'document'
  | 'payment_slip'
  | 'message'
  | 'ad';

const CONTEXT_FOLDERS: Record<MediaContext, string> = {
  listing: 'listings',
  story: 'stories',
  avatar: 'avatars',
  document: 'documents',
  payment_slip: 'payment_slips',
  message: 'messages',
  ad: 'ads',
};

export interface PresignResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_S3_BUCKET &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY,
  );
}

function safeExtension(originalFilename: string): string {
  const ext = originalFilename.split('.').pop()?.toLowerCase() ?? 'bin';
  return /^[a-z0-9]{1,8}$/.test(ext) ? ext : 'bin';
}

function createObjectKey(context: MediaContext, originalFilename: string, ownerId?: string): string {
  const folder = CONTEXT_FOLDERS[context];
  const owner = ownerId && /^[0-9a-f-]{36}$/i.test(ownerId) ? `/${ownerId}` : '';
  return `${folder}${owner}/${randomUUID()}.${safeExtension(originalFilename)}`;
}

/** Stable same-origin URL. The media route redirects to a short-lived S3 URL. */
export function getMediaDeliveryUrl(key: string): string {
  return `/api/media?key=${encodeURIComponent(key)}`;
}

export async function createSignedDownloadUrl(key: string): Promise<string> {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 });
}

export async function uploadFileBuffer(
  context: MediaContext,
  buffer: Buffer,
  contentType: string,
  originalFilename: string,
  ownerId?: string,
): Promise<string> {
  if (!isS3Configured()) throw new Error('Amazon S3 is not configured');
  const key = createObjectKey(context, originalFilename, ownerId);

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  }));

  return getMediaDeliveryUrl(key);
}

export async function createPresignedUpload(
  context: Exclude<MediaContext, 'story' | 'ad'>,
  contentType: string,
  originalFilename: string,
  ownerId?: string,
): Promise<PresignResult> {
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw new Error(`Content type ${contentType} not allowed`);
  }

  if (!isS3Configured()) throw new Error('Amazon S3 is not configured');
  const key = createObjectKey(context, originalFilename, ownerId);

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  const publicUrl = getMediaDeliveryUrl(key);

  return { uploadUrl, publicUrl, key };
}
