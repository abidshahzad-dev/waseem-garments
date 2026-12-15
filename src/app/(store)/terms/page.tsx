import type { Metadata } from 'next';
import { Markdown } from '@/components/blog/markdown';
import { InfoPage } from '@/components/store/info-page';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Terms of sale', alternates: { canonical: '/terms' } };

export const revalidate = 60;

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <InfoPage eyebrow="The small print" title="Terms & conditions" tone="stone">
      {s.pageTerms.trim() ? (
        <Markdown content={s.pageTerms} />
      ) : (
        <>
      <h2>Orders</h2>
      <p>Placing an order is an offer to buy. We confirm every order by phone or WhatsApp, and we may cancel an order if an item is out of stock or the details cannot be confirmed.</p>
      <h2>Prices</h2>
      <p>All prices are in Pakistani Rupees and include taxes. Delivery charges are shown at checkout before you place your order.</p>
      <h2>Colours</h2>
      <p>We photograph our products as accurately as we can, but colours may look slightly different on different screens.</p>
      <h2>Exchanges and returns</h2>
      <p>Exchanges and returns follow our shipping & returns policy.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The version on this page applies to your order.</p>
        </>
      )}
    </InfoPage>
  );
}
