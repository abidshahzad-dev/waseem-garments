'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, DEMO_COOKIE, isDemoAdminAvailable } from '@/lib/demo-admin';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSessionClient } from '@/lib/supabase/server';

export async function signOut() {
  const store = await cookies();
  if (store.get(DEMO_COOKIE)) store.delete(DEMO_COOKIE);
  if (isSupabaseConfigured()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}

/** Demo dashboard sign-in. Refused as soon as Supabase is connected. */
export async function demoSignIn(_prev: { error: string } | null, form: FormData): Promise<{ error: string } | null> {
  if (!isDemoAdminAvailable()) return { error: 'Demo login is off because Supabase is connected. Use your admin account.' };
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (email !== DEMO_ADMIN_EMAIL || password !== DEMO_ADMIN_PASSWORD) return { error: 'Wrong email or password.' };
  (await cookies()).set(DEMO_COOKIE, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8, secure: process.env.NODE_ENV === 'production' && !!process.env.VERCEL });
  redirect('/admin');
}
