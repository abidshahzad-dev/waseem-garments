import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductForm } from '@/components/admin/product-form';
import { requireAdmin } from '@/lib/admin';
import type { Category, Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from('products').select('*, variants:product_variants(*)').eq('id', id).maybeSingle(),
    supabase.from('categories').select('*').order('sort_order'),
  ]);
  if (!product) notFound();
  const p = product as Product;
  p.variants = [...p.variants].sort((a, b) => a.sort_order - b.sort_order);
  return <ProductForm product={p} categories={(categories ?? []) as Category[]} />;
}
