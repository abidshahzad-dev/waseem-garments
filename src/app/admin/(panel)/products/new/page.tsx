import type { Metadata } from 'next';
import { ProductForm } from '@/components/admin/product-form';
import { requireAdmin } from '@/lib/admin';
import { getSettings } from '@/lib/catalog';
import { parseSizePresets } from '@/lib/sizes';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'New product' };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, settings] = await Promise.all([supabase.from('categories').select('*').order('sort_order'), getSettings()]);
  return <ProductForm categories={(data ?? []) as Category[]} sizePresets={parseSizePresets(settings.sizePresets)} />;
}
