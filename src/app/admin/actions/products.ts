'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError, requireAdmin, type ActionResult } from '@/lib/admin';
import { slugify } from '@/lib/format';

const variantSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().trim().min(1, 'Every variant needs a size').max(30),
  color: z.string().trim().min(1, 'Every variant needs a colour').max(40),
  color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Colour must be a hex value like #FFAA00'),
  sku: z.string().trim().max(60).nullable().optional(),
  price: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
});

const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Enter a product name').max(160),
  slug: z.string().trim().max(90).optional(),
  short_description: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  department: z.enum(['women', 'men', 'unisex', 'girls', 'boys', 'baby']),
  season: z.enum(['summer', 'winter', 'festive', 'all']),
  age_group: z.string().trim().max(40).nullable().optional(),
  price: z.number().min(0, 'Price cannot be negative'),
  compare_at_price: z.number().min(0).nullable().optional(),
  images: z.array(z.string().url()).max(12),
  fabric: z.string().trim().max(300).nullable().optional(),
  care: z.string().trim().max(600).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(20),
  art: z.enum(['tee', 'shirt', 'kurta', 'dress', 'frock', 'trousers', 'shorts', 'hoodie', 'sweater', 'coat', 'blazer', 'romper', 'set']),
  is_featured: z.boolean(),
  is_new: z.boolean(),
  is_active: z.boolean(),
  variants: z.array(variantSchema).min(1, 'Add at least one size / colour variant').max(200),
});

export type ProductInput = z.infer<typeof productSchema>;

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form' };
    const { variants, id, ...fields } = parsed.data;

    const seen = new Set<string>();
    for (const v of variants) {
      const key = `${v.color.toLowerCase()}|${v.size.toLowerCase()}`;
      if (seen.has(key)) return { ok: false, error: `Duplicate variant: ${v.color} / ${v.size}` };
      seen.add(key);
    }

    const row = { ...fields, slug: slugify(fields.slug || fields.name) };
    let productId = id;
    if (productId) {
      const { error } = await supabase.from('products').update(row).eq('id', productId);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from('products').insert(row).select('id').single();
      if (error) throw error;
      productId = data.id as string;
    }

    // Sync variants: update kept ones, insert new ones, delete removed ones.
    const { data: existing } = await supabase.from('product_variants').select('id').eq('product_id', productId);
    const keep = new Set(variants.filter((v) => v.id).map((v) => v.id));
    const toDelete = (existing ?? []).map((v) => v.id as string).filter((vid) => !keep.has(vid));
    if (toDelete.length) {
      const { error } = await supabase.from('product_variants').delete().in('id', toDelete);
      if (error) throw error;
    }
    const rows = variants.map((v, i) => ({
      ...(v.id ? { id: v.id } : {}),
      product_id: productId,
      size: v.size,
      color: v.color,
      color_hex: v.color_hex,
      sku: v.sku || null,
      price: v.price ?? null,
      stock: v.stock,
      sort_order: i,
    }));
    const withId = rows.filter((r) => 'id' in r);
    const withoutId = rows.filter((r) => !('id' in r));
    if (withId.length) {
      const { error } = await supabase.from('product_variants').upsert(withId);
      if (error) throw error;
    }
    if (withoutId.length) {
      const { error } = await supabase.from('product_variants').insert(withoutId);
      if (error) throw error;
    }

    revalidatePath('/', 'layout');
    return { ok: true, id: productId, message: 'Product saved' };
  } catch (e) {
    return actionError(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('products').delete().eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}

export async function setProductActive(id: string, active: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('products').update({ is_active: active }).eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}
