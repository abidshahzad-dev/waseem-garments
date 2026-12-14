import type { Metadata } from 'next';
import { PageHero } from '@/components/brand/decor';
import { CartView } from '@/components/store/cart-view';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Your bag', robots: { index: false } };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Almost yours" title="Your shopping bag" tone="stone" />
      <CartView settings={settings} />
    </>
  );
}
