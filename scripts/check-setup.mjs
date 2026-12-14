#!/usr/bin/env node
/**
 * Checks that the live services are reachable, without printing any secret:
 *   - which settings are present (names only)
 *   - every Supabase table answers through the API
 *   - the S3 bucket exists and has a CORS rule for browser uploads
 *
 *   npm run check:setup
 */
import { GetBucketCorsCommand, HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';
import { firstEnv, loadEnv } from './load-env.mjs';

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
for (const name of ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION']) {
  if (process.env[name] && !process.env[name.replace('AWS_', 'S3_')]) {
    console.log(`  note    ${name} works locally, but Vercel reserves that name: add it there as ${name.replace('AWS_', 'S3_')}.`);
  }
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

if (bucket && region && keyId && secret) {
  console.log('\nAmazon S3');
  const s3 = new S3Client({ region, credentials: { accessKeyId: keyId, secretAccessKey: secret } });
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucket }));
    line(true, 'bucket reachable with these keys');
  } catch (e) {
    line(false, `bucket not reachable (${e?.name ?? 'error'}): check the name, region and key permissions`);
  }
  try {
    const cors = await s3.send(new GetBucketCorsCommand({ Bucket: bucket }));
    const allowsPut = cors.CORSRules?.some((r) => r.AllowedMethods?.includes('PUT'));
    line(Boolean(allowsPut), 'CORS rule allowing browser PUT uploads');
  } catch (e) {
    line(false, `CORS rule for browser uploads (${e?.name === 'NoSuchCORSConfiguration' ? 'none set' : e?.name ?? 'error'}): see README`);
  }
}

console.log(problems ? `\n${problems} item(s) need attention.` : '\nEverything is set up.');
process.exitCode = problems ? 1 : 0;
