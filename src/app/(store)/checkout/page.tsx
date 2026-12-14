import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/store/checkout-form';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <div className="container-wg py-10 sm:py-14">
      <p className="eyebrow">Secure checkout</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Where should we send it?</h1>
      <CheckoutForm settings={settings} />
    </div>
  );
}
