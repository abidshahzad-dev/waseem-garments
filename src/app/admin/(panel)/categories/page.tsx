import type { Metadata } from 'next';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { CategoryManager } from '@/components/admin/category-manager';
import { requireAdmin } from '@/lib/admin';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'Categories' };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: products }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('category_id'),
  ]);
  const counts: Record<string, number> = {};
  (products ?? []).forEach((p) => p.category_id && (counts[p.category_id] = (counts[p.category_id] ?? 0) + 1));

  return (
    <>
      <AdminPageHeader title="Categories" text="Collections shown in the menu, the home page and the shop filters." />
      <CategoryManager categories={(data ?? []) as Category[]} counts={counts} />
    </>
  );
}
