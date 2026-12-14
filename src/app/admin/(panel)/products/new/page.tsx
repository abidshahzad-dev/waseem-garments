import type { Metadata } from 'next';
import { ProductForm } from '@/components/admin/product-form';
import { requireAdmin } from '@/lib/admin';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'New product' };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('categories').select('*').order('sort_order');
  return <ProductForm categories={(data ?? []) as Category[]} />;
}
