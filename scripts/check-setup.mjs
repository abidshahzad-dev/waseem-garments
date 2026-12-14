#!/usr/bin/env node
/**
 * Checks that the live services are reachable, without printing any secret (it uploads,
 * views and deletes one tiny test image):
 *   - which settings are present (names only)
 *   - every Supabase table answers through the API
 *   - the S3 bucket exists and has a CORS rule for browser uploads
 *
 *   npm run check:setup
 */
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { firstEnv, loadEnv } from './load-env.mjs';

const REGION_NAMES = ['S3_REGION', 'AWS_S3_REGION', 'AWS_REGION', 'AWS_DEFAULT_REGION'];
const fromShell = new Set(REGION_NAMES.filter((n) => process.env[n]));
loadEnv();
let problems = 0;
const line = (good, text) => {
  if (!good) problems += 1;
  console.log(`  ${good ? 'ok     ' : 'MISSING'} ${text}`);
};

console.log('Settings');
const supabaseUrl = firstEnv('NEXT_PUBLIC_SUPABASE_URL');
const anon = firstEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY');
const service = firstEnv('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_KEY');
line(Boolean(supabaseUrl), 'NEXT_PUBLIC_SUPABASE_URL');
line(Boolean(anon), 'NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)');
line(Boolean(service), 'SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)');
line(Boolean(firstEnv('NEXT_PUBLIC_SITE_URL')), 'NEXT_PUBLIC_SITE_URL');
line(Boolean(firstEnv('SUPABASE_DB_URL', 'DATABASE_URL', 'POSTGRES_URL')), 'SUPABASE_DB_URL (only for npm run db:setup on this laptop)');
const bucket = firstEnv('S3_BUCKET', 'S3_BUCKET_NAME', 'AWS_S3_BUCKET', 'AWS_BUCKET_NAME', 'AWS_S3_BUCKET_NAME');
const region = firstEnv('S3_REGION', 'AWS_S3_REGION', 'AWS_REGION', 'AWS_DEFAULT_REGION');
const keyId = firstEnv('S3_ACCESS_KEY_ID', 'AWS_S3_ACCESS_KEY_ID', 'AWS_ACCESS_KEY_ID');
const secret = firstEnv('S3_SECRET_ACCESS_KEY', 'AWS_S3_SECRET_ACCESS_KEY', 'AWS_SECRET_ACCESS_KEY');
line(Boolean(bucket), 'S3 bucket name (S3_BUCKET)');
line(Boolean(region), 'S3 region (S3_REGION)');
line(Boolean(keyId), 'S3 access key id (S3_ACCESS_KEY_ID)');
line(Boolean(secret), 'S3 secret key (S3_SECRET_ACCESS_KEY)');
console.log(`  ${firstEnv('S3_ENDPOINT', 'S3_ENDPOINT_URL', 'AWS_ENDPOINT_URL_S3', 'AWS_S3_ENDPOINT', 'AWS_ENDPOINT', 'SUPABASE_S3_ENDPOINT') ? 'ok     ' : 'not set'} S3_ENDPOINT (needed for Supabase Storage S3; leave empty for Amazon S3)`);
for (const name of ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION']) {
  if (process.env[name] && !process.env[name.replace('AWS_', 'S3_')]) {
    console.log(`  note    ${name} works locally, but Vercel reserves that name: add it there as ${name.replace('AWS_', 'S3_')}.`);
  }
}

{
  const resend = firstEnv('RESEND_API_KEY');
  const smtp = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].every((n) => firstEnv(n));
  console.log('\nOrder confirmation emails');
  line(Boolean(resend || smtp), resend ? 'sending with Resend (RESEND_API_KEY)' : smtp ? 'sending with SMTP (SMTP_HOST, SMTP_USER, SMTP_PASS)' : 'email provider: add RESEND_API_KEY, or SMTP_HOST + SMTP_USER + SMTP_PASS');
  console.log(`  ${firstEnv('EMAIL_FROM') ? 'ok     ' : 'not set'} EMAIL_FROM (sender name and address)`);
}

if (supabaseUrl && service) {
  console.log('\nSupabase tables');
  const tables = ['admins', 'categories', 'products', 'product_variants', 'orders', 'order_items', 'posts', 'messages', 'subscribers', 'site_settings'];
  for (const t of tables) {
    try {
      const res = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/${t}?select=*&limit=1`, {
        headers: { apikey: service, Authorization: `Bearer ${service}`, Prefer: 'count=exact' },
      });
      const count = res.headers.get('content-range')?.split('/')[1];
      line(res.ok, `${t}${res.ok ? `  (${count ?? '?'} rows)` : `  (HTTP ${res.status}: run npm run db:setup)`}`);
    } catch {
      line(false, `${t}  (could not reach Supabase)`);
    }
  }
}

{
  // Help when the endpoint was saved under another name: report the NAME only.
  const known = ['S3_ENDPOINT', 'S3_ENDPOINT_URL', 'AWS_ENDPOINT_URL_S3', 'AWS_S3_ENDPOINT', 'AWS_ENDPOINT', 'SUPABASE_S3_ENDPOINT'];
  const elsewhere = Object.keys(process.env).filter((n) => !known.includes(n) && n !== 'S3_PUBLIC_URL' && /\/storage\/v1\/s3/.test(process.env[n] ?? ''));
  for (const n of elsewhere) console.log(`  note    ${n} looks like a Supabase S3 endpoint: rename it to S3_ENDPOINT`);
  if (/\/storage\/v1\/s3/.test(process.env.S3_PUBLIC_URL ?? '')) console.log('  note    S3_PUBLIC_URL holds the Supabase S3 endpoint; the app uses it as S3_ENDPOINT');
}
let endpoint = firstEnv('S3_ENDPOINT', 'S3_ENDPOINT_URL', 'AWS_ENDPOINT_URL_S3', 'AWS_S3_ENDPOINT', 'AWS_ENDPOINT', 'SUPABASE_S3_ENDPOINT').replace(/\/+$/, '');
let publicBase = firstEnv('S3_PUBLIC_URL', 'AWS_S3_PUBLIC_URL', 'NEXT_PUBLIC_S3_PUBLIC_URL').replace(/\/+$/, '');
if (!endpoint && publicBase.includes('/storage/v1/s3')) [endpoint, publicBase] = [publicBase, ''];
if (bucket && region && keyId && secret) {
  console.log(`\nImage storage (${endpoint.includes('supabase') ? 'Supabase Storage via S3' : endpoint ? 'S3-compatible endpoint' : 'Amazon S3'})`);
  const regionName = REGION_NAMES.find((n) => process.env[n]?.trim());
  console.log(`  info    region is read from ${regionName}${fromShell.has(regionName) ? ' (set in Windows, which wins over .env)' : ''}`);
  if (!endpoint) {
    // Ask AWS where the bucket really lives (the reply header says so even when access is refused).
    try {
      const res = await fetch(`https://${bucket}.s3.amazonaws.com/`, { method: 'HEAD' });
      const actual = res.headers.get('x-amz-bucket-region');
      if (actual) line(actual === region, actual === region ? `region matches the bucket (${actual})` : `region does not match: the bucket is in ${actual}`);
    } catch {}
  }
  const s3 = new S3Client({
    region,
    credentials: { accessKeyId: keyId, secretAccessKey: secret },
    ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
  const key = `site/setup-check-${Date.now()}.png`;
  const publicUrl = publicBase
    ? `${publicBase}/${key}`
    : endpoint.includes('/storage/v1/s3')
      ? `${endpoint.replace('/storage/v1/s3', '/storage/v1/object/public')}/${bucket}/${key}`
      : endpoint
        ? `${endpoint}/${bucket}/${key}`
        : `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  // 1x1 transparent PNG
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
  const headers = { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' };
  let uploaded = false;
  try {
    const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: 'image/png', ContentLength: png.length, CacheControl: headers['Cache-Control'] }), { expiresIn: 120 });
    const put = await fetch(url, { method: 'PUT', headers, body: png });
    uploaded = put.ok;
    line(put.ok, put.ok ? 'test image uploaded with a signed link' : `signed upload refused (HTTP ${put.status}): check the bucket name and keys`);
    if (put.ok) {
      const origin = (firstEnv('NEXT_PUBLIC_SITE_URL') || 'http://localhost:3000').replace(/\/+$/, '');
      const pre = await fetch(url, { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type,cache-control' } });
      const allow = pre.headers.get('access-control-allow-origin');
      line(pre.ok && (allow === '*' || allow === origin), `browser uploads allowed from ${origin} (CORS)`);
    }
  } catch (e) {
    line(false, `signed upload failed (${e?.name ?? 'error'})`);
  }
  if (uploaded) {
    const get = await fetch(publicUrl).catch(() => null);
    line(Boolean(get?.ok), get?.ok ? 'uploaded image is publicly visible' : `uploaded image is not public (HTTP ${get?.status ?? '-'}): make the bucket public`);
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch(() => console.log('  note    could not delete the test image ' + key));
  }
}

console.log(problems ? `\n${problems} item(s) need attention.` : '\nEverything is set up.');
process.exitCode = problems ? 1 : 0;
