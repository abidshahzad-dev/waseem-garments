'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError, requireAdmin, type ActionResult } from '@/lib/admin';
import { DEFAULT_SETTINGS } from '@/lib/settings';
import { slugify } from '@/lib/format';

// ------------------------------------------------------------ categories
const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Enter a category name').max(80),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(400).nullable().optional(),
  image_url: z.string().url().nullable().optional().or(z.literal('')),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  sort_order: z.number().int().min(0).max(999),
});

export async function saveCategory(input: z.infer<typeof categorySchema>): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form' };
    const { id, ...row } = parsed.data;
    const values = { ...row, slug: slugify(row.slug || row.name) || `category-${crypto.randomUUID().slice(0, 8)}`, image_url: row.image_url || null, description: row.description || null };
    const { error } = id ? await supabase.from('categories').update(values).eq('id', id) : await supabase.from('categories').insert(values);
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true, message: 'Category saved' };
  } catch (e) {
    return actionError(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('categories').delete().eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}

// ------------------------------------------------------------ blog posts
const postSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, 'Enter a title').max(200),
  slug: z.string().trim().max(90).optional(),
  excerpt: z.string().trim().max(500).nullable().optional(),
  content: z.string().max(50000),
  cover_image: z.string().url().nullable().optional().or(z.literal('')),
  author: z.string().trim().max(80).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10),
  is_published: z.boolean(),
});

export async function savePost(input: z.infer<typeof postSchema>): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = postSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form' };
    const { id, ...row } = parsed.data;

    let publishedAt: string | null = null;
    if (row.is_published) {
      const existing = id ? (await supabase.from('posts').select('published_at').eq('id', id).maybeSingle()).data : null;
      publishedAt = existing?.published_at ?? new Date().toISOString();
    }
    const values = { ...row, slug: slugify(row.slug || row.title) || `post-${crypto.randomUUID().slice(0, 8)}`, cover_image: row.cover_image || null, published_at: publishedAt };

    if (id) {
      const { error } = await supabase.from('posts').update(values).eq('id', id);
      if (error) throw error;
      revalidatePath('/', 'layout');
      return { ok: true, id, message: 'Post saved' };
    }
    const { data, error } = await supabase.from('posts').insert(values).select('id').single();
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true, id: data.id as string, message: 'Post saved' };
  } catch (e) {
    return actionError(e);
  }
}

export async function deletePost(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('posts').delete().eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}

// ------------------------------------------------------------ messages
export async function setMessageRead(id: string, isRead: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('messages').update({ is_read: isRead }).eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('messages').delete().eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}

// ------------------------------------------------------------ site settings
const settingsKeys = Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[];

export async function saveSettings(input: Record<string, string | number>): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const data: Record<string, string | number> = {};
    for (const key of settingsKeys) {
      const value = input[key];
      if (value === undefined) continue;
      if (typeof DEFAULT_SETTINGS[key] === 'number') {
        if (String(value).trim() === '') return { ok: false, error: `Please fill in every number field (${key} is empty).` };
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) return { ok: false, error: `${key} must be a positive number` };
        data[key] = n;
      } else {
        const long = key.startsWith('page') || key === 'faqText' || key === 'sizePresets';
        data[key] = String(value).slice(0, long ? 20000 : 4000);
      }
    }
    const { error } = await supabase.from('site_settings').upsert({ id: 1, data });
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true, message: 'Settings saved' };
  } catch (e) {
    return actionError(e);
  }
}
