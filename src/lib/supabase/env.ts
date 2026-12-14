/**
 * Supabase keys. When they are missing the shop still runs on built-in demo
 * products (see demo-data.ts) so the design can be previewed before Supabase is set up.
 * The dashboard always needs Supabase.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
// Supabase's newer "publishable" key works the same as the older "anon" key.
// (NEXT_PUBLIC_* names must be written out in full so Next.js can put them in the browser bundle.)
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  '';

/** Server-only key that bypasses row level security: the older "service_role" key or the newer "secret" key. */
export function serviceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_KEY || '';
}

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20;
}

export function hasServiceRole(): boolean {
  return isSupabaseConfigured() && serviceRoleKey().length > 20;
}
