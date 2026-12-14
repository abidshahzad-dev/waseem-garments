import type { Metadata } from 'next';
import { PageHero } from '@/components/brand/decor';
import { WishlistView } from '@/components/store/wishlist-view';
import { getProducts, getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false } };
export const revalidate = 60;

export default async function WishlistPage() {
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  return (
    <>
      <PageHero eyebrow="Saved for later" title="Your wishlist" text="Everything you have saved, in one place." tone="stone" />
      <WishlistView settings={settings} products={products} />
    </>
  );
}
