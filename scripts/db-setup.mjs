#!/usr/bin/env node
/**
 * Creates or updates every table, function, security rule and the "media" storage bucket
 * in your Supabase database by running supabase/schema.sql. Safe to run again.
 *
 *   npm run db:setup
 *   npm run db:setup -- --admin you@example.com   (also gives that Supabase user dashboard access)
 *
 * Needs SUPABASE_DB_URL in .env / .env.local: Supabase -> Connect -> "Session pooler" connection string
 * (with your database password filled in). Nothing secret is printed.
 */
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { firstEnv, loadEnv } from './load-env.mjs';

loadEnv();
const dbUrl = firstEnv('SUPABASE_DB_URL', 'DATABASE_URL', 'POSTGRES_URL');
if (!dbUrl) {
  console.error(
    'SUPABASE_DB_URL is not set.\n' +
      'Add it to .env (Supabase -> Connect -> Session pooler), or paste supabase/schema.sql into\n' +
      'Supabase -> SQL Editor -> New query and press Run instead.',
  );
  process.exit(1);
}

const adminFlag = process.argv.indexOf('--admin');
const adminEmail = adminFlag > -1 ? process.argv[adminFlag + 1]?.trim().toLowerCase() : '';

// Supabase uses its own certificate authority, so keep TLS on but skip the CA check.
const url = new URL(dbUrl);
url.searchParams.delete('sslmode');
const client = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } });

const TABLES = ['admins', 'categories', 'products', 'product_variants', 'orders', 'order_items', 'posts', 'messages', 'subscribers', 'site_settings', 'analytics_events'];

try {
  await client.connect();
  console.log('Connected to Supabase. Running supabase/schema.sql …');
  await client.query(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));

  const { rows } = await client.query(
    `select c.relname as name, c.relrowsecurity as rls
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and c.relname = any($1)`,
    [TABLES],
  );
  const found = new Map(rows.map((r) => [r.name, r.rls]));
  for (const t of TABLES) console.log(`  ${found.has(t) ? 'ok     ' : 'MISSING'} ${t}${found.get(t) ? '  (row level security on)' : ''}`);
  const bucket = await client.query(`select public from storage.buckets where id = 'media'`);
  console.log(`  ${bucket.rowCount ? 'ok     ' : 'MISSING'} storage bucket "media" (fallback when S3 is not set)`);

  if (adminEmail) {
    const res = await client.query(
      `insert into public.admins (user_id, email)
       select id, email from auth.users where lower(email) = $1
       on conflict (user_id) do nothing returning email`,
      [adminEmail],
    );
    const exists = await client.query(`select 1 from auth.users where lower(email) = $1`, [adminEmail]);
    if (!exists.rowCount) console.log(`\nNo Supabase user with that email yet. Create it in Authentication -> Users (tick "Auto Confirm User"), then run this again.`);
    else console.log(res.rowCount ? `\nDashboard access given to ${adminEmail}.` : `\n${adminEmail} already has dashboard access.`);
  }

  const missing = TABLES.filter((t) => !found.has(t));
  console.log(missing.length ? `\n${missing.length} table(s) missing.` : '\nDatabase is ready.');
  process.exitCode = missing.length ? 1 : 0;
} catch (error) {
  console.error('Database setup failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
