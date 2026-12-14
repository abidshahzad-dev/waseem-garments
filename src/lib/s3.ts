import 'server-only';
import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

/**
 * Image uploads to an Amazon S3 bucket.
 *
 * The dashboard asks the server for a short-lived "presigned" upload link, then the browser
 * sends the photo straight to S3. Photos never pass through Vercel, so its 4.5 MB request
 * limit does not apply and uploads stay fast.
 *
 * Works with Amazon S3 and with Supabase Storage's S3 connection
 * (Supabase -> Storage -> S3: set S3_ENDPOINT to the "Endpoint" shown there).
 *
 * Settings (Vercel -> Settings -> Environment Variables, or .env.local):
 *   S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY,
 *   S3_ENDPOINT (only for Supabase or another S3-compatible store), and optional S3_PUBLIC_URL
 *   (a CloudFront or custom domain in front of the bucket).
 * Vercel reserves the AWS_* names, so use the S3_* names there. Locally the AWS_* names also work.
 * When S3 is not set, uploads fall back to the Supabase Storage "media" bucket.
 */

const first = (...names: string[]) => names.map((n) => process.env[n]?.trim()).find(Boolean) ?? '';

function config() {
  const bucket = first('S3_BUCKET', 'S3_BUCKET_NAME', 'AWS_S3_BUCKET', 'AWS_BUCKET_NAME', 'AWS_S3_BUCKET_NAME');
  const region = first('S3_REGION', 'AWS_S3_REGION', 'AWS_REGION', 'AWS_DEFAULT_REGION');
  const accessKeyId = first('S3_ACCESS_KEY_ID', 'AWS_S3_ACCESS_KEY_ID', 'AWS_ACCESS_KEY_ID');
  const secretAccessKey = first('S3_SECRET_ACCESS_KEY', 'AWS_S3_SECRET_ACCESS_KEY', 'AWS_SECRET_ACCESS_KEY');
  let endpoint = first('S3_ENDPOINT', 'S3_ENDPOINT_URL', 'AWS_ENDPOINT_URL_S3', 'AWS_S3_ENDPOINT', 'AWS_ENDPOINT', 'SUPABASE_S3_ENDPOINT').replace(/\/+$/, '');
  let publicUrl = first('S3_PUBLIC_URL', 'AWS_S3_PUBLIC_URL', 'NEXT_PUBLIC_S3_PUBLIC_URL').replace(/\/+$/, '');
  // A Supabase S3 endpoint pasted into S3_PUBLIC_URL is really the endpoint.
  if (!endpoint && publicUrl.includes('/storage/v1/s3')) [endpoint, publicUrl] = [publicUrl, ''];
  return { bucket, region, accessKeyId, secretAccessKey, endpoint, publicUrl };
}

export function isS3Configured(): boolean {
  const c = config();
  return Boolean(c.bucket && c.region && c.accessKeyId && c.secretAccessKey);
}

let client: S3Client | null = null;
function s3() {
  const c = config();
  client ??= new S3Client({
    region: c.region,
    credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey },
    ...(c.endpoint ? { endpoint: c.endpoint, forcePathStyle: true } : {}),
    // Keep presigned links plain: no extra checksum fields the browser would have to send.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
  return client;
}

/** The public address of an uploaded object. */
export function publicUrlFor(key: string): string {
  const c = config();
  const path = key.split('/').map(encodeURIComponent).join('/');
  if (c.publicUrl) return `${c.publicUrl}/${path}`;
  // Supabase Storage: .../storage/v1/s3 -> .../storage/v1/object/public/<bucket>/<key>
  if (c.endpoint.includes('/storage/v1/s3')) return `${c.endpoint.replace('/storage/v1/s3', '/storage/v1/object/public')}/${c.bucket}/${path}`;
  if (c.endpoint) return `${c.endpoint}/${c.bucket}/${path}`;
  return `https://${c.bucket}.s3.${c.region}.amazonaws.com/${path}`;
}

export const UPLOAD_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_FOLDERS = ['products', 'categories', 'posts', 'site'] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

/** Signs a one-file upload. The browser must send the same Content-Type, Content-Length and Cache-Control. */
export async function createUpload(folder: UploadFolder, contentType: string, size: number) {
  const c = config();
  const now = new Date();
  const key = `${folder}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}.${UPLOAD_TYPES[contentType]}`;
  const cacheControl = 'public, max-age=31536000, immutable';
  const uploadUrl = await getSignedUrl(
    s3(),
    new PutObjectCommand({ Bucket: c.bucket, Key: key, ContentType: contentType, ContentLength: size, CacheControl: cacheControl }),
    { expiresIn: 300 },
  );
  return { uploadUrl, publicUrl: publicUrlFor(key), headers: { 'Content-Type': contentType, 'Cache-Control': cacheControl } };
}
