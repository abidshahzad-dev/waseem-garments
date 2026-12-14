'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { ProductCard } from '@/components/product/product-card';
import type { Product, SiteSettings } from '@/lib/types';
import { useStore } from './store-provider';

export function WishlistView({ settings, products }: { settings: SiteSettings; products: Product[] }) {
  const { wishlist, ready } = useStore();
  if (!ready) return <div className="container-wg py-24 text-center text-ink-soft">Loading…</div>;

  // Show live product data (current price and stock); drop items that were removed from the shop.
  const items = wishlist.map((w) => products.find((p) => p.id === w.productId)).filter((p): p is Product => Boolean(p));

  if (items.length === 0) {
    return (
      <div className="container-wg flex flex-col items-center gap-5 py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-stone">
          <Heart className="h-10 w-10" />
        </div>
        <h2 className="text-3xl">No favourites yet</h2>
        <p className="max-w-md text-ink-soft">Tap the heart on any style to save it here. Your list stays on this device.</p>
        <Link href="/shop" className="btn btn-primary">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="container-wg py-12">
      <p className="mb-8 text-[15px] text-ink-soft">
        <strong>{items.length}</strong> saved {items.length === 1 ? 'item' : 'items'}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.id} product={p} currency={settings.currency} index={i} />
        ))}
      </div>
    </div>
  );
}
