import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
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

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];

export interface PresignResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

export async function uploadFileBuffer(
  context: 'listing' | 'avatar' | 'document' | 'payment_slip' | 'message',
  buffer: Buffer,
  contentType: string,
  originalFilename: string,
): Promise<string> {
  const ext = originalFilename.split('.').pop() ?? 'bin';
  const key = `${context}s/${randomUUID()}.${ext}`;

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  }));

  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

export async function createPresignedUpload(
  context: 'listing' | 'avatar' | 'document' | 'payment_slip' | 'message',
  contentType: string,
  originalFilename: string,
): Promise<PresignResult> {
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw new Error(`Content type ${contentType} not allowed`);
  }

  const ext = originalFilename.split('.').pop() ?? 'bin';
  const key = `${context}s/${randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  const publicUrl = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;

  return { uploadUrl, publicUrl, key };
}
