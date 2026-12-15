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
  /** Stock when the form was opened; the save applies only the change (see save_product in schema.sql). */
  original_stock: z.number().int().min(0).nullable().optional(),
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

    // Names in Urdu (or other non-Latin text) slugify to nothing: use a short generated one.
    const slug = slugify(fields.slug || fields.name) || `item-${crypto.randomUUID().slice(0, 8)}`;
    const { data: productId, error } = await supabase.rpc('save_product', {
      product: { ...fields, id: id ?? null, slug },
      variants: variants.map((v) => ({ ...v, sku: v.sku || null, price: v.price ?? null })),
    });
    if (error) {
      const busy = error.message.match(/VARIANT_HAS_ORDERS:\s*(.+)/);
      if (busy) return { ok: false, error: `${busy[1]} has orders that are not delivered yet, so it cannot be removed. Set its stock to 0 instead.` };
      throw error;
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
    const productId = z.string().uuid().parse(id);
    // Open orders still need this product's variants (to restock if they are cancelled).
    const { data: open } = await supabase
      .from('order_items')
      .select('id, order:orders!inner(status)')
      .eq('product_id', productId)
      .not('order.status', 'in', '(delivered,cancelled)')
      .limit(1);
    if (open?.length) return { ok: false, error: 'This product has orders that are not delivered yet. Hide it from the shop instead, or delete it after those orders are delivered or cancelled.' };
    const { error } = await supabase.from('products').delete().eq('id', productId);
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
