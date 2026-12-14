import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { ProductRowActions } from '@/components/admin/product-row-actions';
import { StatusBadge } from '@/components/admin/status-badge';
import { GarmentArt } from '@/components/brand/garment-art';
import { requireAdmin } from '@/lib/admin';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Products' };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { supabase } = await requireAdmin();
  const { q, category } = await searchParams;

  let query = supabase.from('products').select('*, category:categories(name, slug), variants:product_variants(stock, color_hex)').order('created_at', { ascending: false });
  if (q) query = query.ilike('name', `%${q.replace(/[%,]/g, ' ')}%`);
  if (category) query = query.eq('category_id', category);
  const [{ data }, { data: categories }] = await Promise.all([query, supabase.from('categories').select('id, name').order('sort_order')]);
  const products = (data ?? []) as Product[];

  return (
    <>
      <AdminPageHeader
        title="Products"
        text={`${products.length} products`}
        action={
          <Link href="/admin/products/new" className="admin-btn">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search products" className="admin-input w-64" />
        <select name="category" defaultValue={category ?? ''} className="admin-input w-48">
          <option value="">All categories</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="admin-btn-light">Filter</button>
      </form>

      <div className="admin-card overflow-x-auto p-0">
        {products.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-soft">
            No products yet.{' '}
            <Link href="/admin/products/new" className="font-bold underline">
              Add your first product
            </Link>{' '}
            or import the demo catalogue from <Link href="/admin/settings" className="font-bold underline">Site settings</Link>.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => {
                const stock = p.variants.reduce((s, v) => s + Number(v.stock), 0);
                return (
                  <tr key={p.id} className="hover:bg-cream/40">
                    <td className="px-5 py-3">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-cream">
                          {p.images[0] ? (
                            <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                          ) : (
                            <GarmentArt art={p.art} color={p.variants[0]?.color_hex ?? '#FFC94A'} className="h-full w-full p-1" />
                          )}
                        </span>
                        <span className="font-bold hover:underline">{p.name}</span>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{p.category?.name ?? '—'}</td>
                    <td className="px-5 py-3 font-semibold">{formatPrice(Number(p.price))}</td>
                    <td className="px-5 py-3">
                      <span className={stock === 0 ? 'font-bold text-red-700' : stock < 10 ? 'font-bold text-amber-700' : ''}>{stock}</span>
                      <span className="text-ink-soft"> · {p.variants.length} variants</span>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={p.is_active ? 'active' : 'hidden'} />
                      {p.is_featured && <span className="ml-1 text-xs font-bold text-coral">★ Featured</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <ProductRowActions id={p.id} slug={p.slug} active={p.is_active} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
