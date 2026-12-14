import 'server-only';
import { redirect, unstable_rethrow } from 'next/navigation';
import { createDemoClient, DEMO_USER, isDemoAdminSignedIn } from './demo-admin';
import { isSupabaseConfigured } from './supabase/env';
import { createSessionClient } from './supabase/server';

export type AdminContext = Awaited<ReturnType<typeof getAdmin>>;

/** The signed-in user and whether they are listed in public.admins. */
export async function getAdmin() {
  if (!isSupabaseConfigured()) {
    // Demo dashboard (sample data, read-only) — only while Supabase is not connected.
    if (await isDemoAdminSignedIn()) {
      return { supabase: createDemoClient() as unknown as Awaited<ReturnType<typeof createSessionClient>>, user: DEMO_USER, isAdmin: true, demo: true } as const;
    }
    return { supabase: null, user: null, isAdmin: false } as const;
  }
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { supabase, user: null, isAdmin: false } as const;
  const { data: row } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
  return { supabase, user, isAdmin: Boolean(row) } as const;
}

/** Use at the top of every dashboard page and server action. */
export async function requireAdmin() {
  const ctx = await getAdmin();
  if (!ctx.supabase || !ctx.user) redirect('/admin/login');
  if (!ctx.isAdmin) throw new Error('You do not have admin access.');
  return { supabase: ctx.supabase, user: ctx.user };
}

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string };

export function actionError(error: unknown): ActionResult {
  unstable_rethrow(error); // let redirect() to the login page through
  const message = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : 'Something went wrong';
  if (message.includes('duplicate key') && message.includes('slug')) return { ok: false, error: 'That URL slug is already used. Please choose another.' };
  return { ok: false, error: message };
}
