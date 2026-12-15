import { z } from 'zod';
import { getAdmin } from '@/lib/admin';
import { fail, ok, rateLimited, readJson } from '@/lib/api';
import { createUpload, isS3Configured, UPLOAD_FOLDERS, UPLOAD_MAX_BYTES, UPLOAD_TYPES } from '@/lib/s3';

const uploadSchema = z.object({
  folder: z.enum(UPLOAD_FOLDERS),
  contentType: z.string().refine((t) => Object.hasOwn(UPLOAD_TYPES, t), 'Use a JPG, PNG, WebP, AVIF or GIF image'),
  size: z.number().int().positive().max(UPLOAD_MAX_BYTES, 'Images must be 5 MB or smaller'),
});

/**
 * POST /api/admin/upload — admins only.
 * Returns a 5-minute S3 upload link for one image, or { provider: 'supabase' } when S3 is not set
 * (the dashboard then uploads to Supabase Storage instead).
 */
export async function POST(request: Request) {
  const admin = await getAdmin();
  if (!admin.user || !admin.isAdmin) return fail(401, 'Please sign in as an admin.');
  if ('demo' in admin && admin.demo) return fail(403, 'Demo mode: photo uploads are off. Connect Supabase and S3 to upload images.');
  if (rateLimited(request, 'upload', 60)) return fail(429, 'Too many uploads. Please wait a minute.');

  const parsed = uploadSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, parsed.error.issues[0]?.message ?? 'Invalid upload');

  if (!isS3Configured()) return ok({ provider: 'supabase' as const });
  try {
    const upload = await createUpload(parsed.data.folder, parsed.data.contentType, parsed.data.size);
    return ok({ provider: 's3' as const, ...upload });
  } catch (error) {
    console.error('s3 presign failed', error instanceof Error ? error.message : error);
    return fail(500, 'Could not prepare the upload. Check the S3 settings.');
  }
}
