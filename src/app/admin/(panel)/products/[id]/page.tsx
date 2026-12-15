import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductForm } from '@/components/admin/product-form';
import { requireAdmin } from '@/lib/admin';
import { getSettings } from '@/lib/catalog';
import { parseSizePresets } from '@/lib/sizes';
import type { Category, Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const [{ data: product }, { data: categories }, settings] = await Promise.all([
    supabase.from('products').select('*, variants:product_variants(*)').eq('id', id).maybeSingle(),
    supabase.from('categories').select('*').order('sort_order'),
    getSettings(),
  ]);
  if (!product) notFound();
  const p = product as Product;
  p.variants = [...p.variants].sort((a, b) => a.sort_order - b.sort_order);
  // The key remounts the form after a save, so it picks up new variant ids and current stock.
  return <ProductForm key={(product as { updated_at?: string }).updated_at ?? p.id} product={p} categories={(categories ?? []) as Category[]} sizePresets={parseSizePresets(settings.sizePresets)} />;
}
