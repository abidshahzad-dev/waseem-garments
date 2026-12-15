import type { Metadata } from 'next';
import { Markdown } from '@/components/blog/markdown';
import { InfoPage } from '@/components/store/info-page';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Privacy policy', alternates: { canonical: '/privacy-policy' } };
export const revalidate = 60;

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <InfoPage eyebrow="Your data" title="Privacy policy" tone="stone">
      {s.pagePrivacy.trim() ? (
        <Markdown content={s.pagePrivacy} />
      ) : (
        <>
      <p>We only collect what we need to deliver your order and look after you as a customer.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Your name, phone, email and delivery address when you place an order.</li>
        <li>Your message details when you contact us.</li>
        <li>Your email address if you join our newsletter.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To process, confirm and deliver your orders.</li>
        <li>To answer your questions and handle exchanges.</li>
        <li>To send offers, only if you subscribed — you can unsubscribe at any time.</li>
      </ul>
      <p>We never sell your information. We share it only with our courier partners to deliver your parcel.</p>
      <h2>Your cart and wishlist</h2>
      <p>Your bag and wishlist are saved in your own browser, not on our servers.</p>
      <h2>Contact</h2>
      <p>To see or delete your data, email us at {s.email}.</p>
        </>
      )}
    </InfoPage>
  );
}
