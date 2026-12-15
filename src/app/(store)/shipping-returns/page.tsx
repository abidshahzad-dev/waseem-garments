import type { Metadata } from 'next';
import { Markdown } from '@/components/blog/markdown';
import { InfoPage } from '@/components/store/info-page';
import { getSettings } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';

export const metadata: Metadata = { title: 'Delivery & exchanges', description: 'Delivery fees and times across Pakistan, cash on delivery, and our 7-day size exchange policy.', alternates: { canonical: '/shipping-returns' } };
export const revalidate = 60;

export default async function ShippingPage() {
  const s = await getSettings();
  return (
    <InfoPage eyebrow="Good to know" title="Shipping & returns" tone="stone">
      {s.pageShipping.trim() ? (
        <Markdown content={s.pageShipping} />
      ) : (
        <>
      <h2>Delivery</h2>
      <ul>
        <li>We deliver to every city in Pakistan through trusted courier partners.</li>
        <li>Delivery costs {formatPrice(s.shippingFee, s.currency)} and is <strong>free on orders over {formatPrice(s.freeShippingOver, s.currency)}</strong>.</li>
        <li>Orders are dispatched within 1–2 working days and usually arrive in 2–5 working days.</li>
        <li>We call or WhatsApp you to confirm cash-on-delivery orders before dispatch.</li>
      </ul>
      <h2>Exchanges</h2>
      <p>Wrong size? No problem. You can exchange unworn, unwashed items with their tags within <strong>7 days</strong> of delivery.</p>
      <ol>
        <li>Message us on WhatsApp ({s.phone}) with your order number.</li>
        <li>Send the item back to our shop address: {s.address}.</li>
        <li>We dispatch the new size as soon as the item reaches us.</li>
      </ol>
      <h2>Returns & refunds</h2>
      <p>If an item arrives damaged or faulty, tell us within 48 hours with a photo and we will replace it or refund you in full, including delivery.</p>
      <p>For hygiene reasons, underwear and items marked final sale cannot be returned unless faulty.</p>
        </>
      )}
    </InfoPage>
  );
}
