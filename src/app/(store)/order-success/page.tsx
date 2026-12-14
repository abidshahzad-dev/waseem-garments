import type { Metadata } from 'next';
import { OrderSuccess } from '@/components/store/order-success';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Thank you!', robots: { index: false } };

export default async function OrderSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const [{ order }, settings] = await Promise.all([searchParams, getSettings()]);
  return <OrderSuccess orderNumber={order ?? ''} settings={settings} />;
}
