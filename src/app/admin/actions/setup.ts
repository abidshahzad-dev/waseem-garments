'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError, requireAdmin, type ActionResult } from '@/lib/admin';
import { DEMO_CATEGORIES, DEMO_POSTS, DEMO_PRODUCTS } from '@/lib/demo-data';
import { hasServiceRole } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';

/** Copies the built-in demo categories, products, variants and posts into Supabase (safe to run twice). */
export async function importDemoContent(): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const opts = { onConflict: 'id', ignoreDuplicates: true };

    const cats = DEMO_CATEGORIES.map((c) => ({ ...c }));
    let res = await supabase.from('categories').upsert(cats, opts);
    if (res.error) throw res.error;

    const products = DEMO_PRODUCTS.map(({ category: _c, variants: _v, ...p }) => p);
    res = await supabase.from('products').upsert(products, opts);
    if (res.error) throw res.error;

    const variants = DEMO_PRODUCTS.flatMap((p) => p.variants);
    res = await supabase.from('product_variants').upsert(variants, opts);
    if (res.error) throw res.error;

    res = await supabase.from('posts').upsert(DEMO_POSTS, opts);
    if (res.error) throw res.error;

    revalidatePath('/', 'layout');
    return { ok: true, message: `Imported ${cats.length} categories, ${products.length} products (${variants.length} variants) and ${DEMO_POSTS.length} posts.` };
  } catch (e) {
    return actionError(e);
  }
}

// ------------------------------------------------------------ team (admin users)
const newAdminSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

export async function addAdmin(input: z.infer<typeof newAdminSchema>): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!hasServiceRole()) return { ok: false, error: 'SUPABASE_SERVICE_ROLE_KEY is needed to add team members.' };
    const parsed = newAdminSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form' };
    const service = createServiceClient();
    const email = parsed.data.email.toLowerCase();

    let userId: string | undefined;
    let existed = false;
    const created = await service.auth.admin.createUser({ email, password: parsed.data.password, email_confirm: true });
    if (created.error) {
      // Already registered? Find the existing user and just grant access (their password is not changed).
      if (!/already|registered|exists/i.test(created.error.message)) throw created.error;
      for (let page = 1; page <= 20 && !userId; page++) {
        const { data: list } = await service.auth.admin.listUsers({ page, perPage: 1000 });
        userId = list?.users.find((u) => u.email?.toLowerCase() === email)?.id;
        if (!list || list.users.length < 1000) break;
      }
      if (!userId) throw created.error;
      existed = true;
    } else {
      userId = created.data.user.id;
    }

    const { error } = await service.from('admins').upsert({ user_id: userId, email });
    if (error) throw error;
    revalidatePath('/admin/team');
    return {
      ok: true,
      message: existed
        ? `${email} already had an account, so its password was not changed. They can sign in with their existing password.`
        : `${email} can now sign in to the dashboard.`,
    };
  } catch (e) {
    return actionError(e);
  }
}

export async function removeAdmin(userId: string): Promise<ActionResult> {
  try {
    const { user } = await requireAdmin();
    if (userId === user.id) return { ok: false, error: 'You cannot remove your own access.' };
    if (!hasServiceRole()) return { ok: false, error: 'SUPABASE_SERVICE_ROLE_KEY is needed to manage the team.' };
    const service = createServiceClient();
    const { count } = await service.from('admins').select('user_id', { count: 'exact', head: true });
    if ((count ?? 0) <= 1) return { ok: false, error: 'The shop needs at least one admin.' };
    const { error } = await service.from('admins').delete().eq('user_id', z.string().uuid().parse(userId));
    if (error) throw error;
    revalidatePath('/admin/team');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}
