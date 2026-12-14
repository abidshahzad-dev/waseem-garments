import type { Metadata } from 'next';
import { PageHero } from '@/components/brand/decor';
import { TrackOrderForm } from '@/components/store/track-order-form';

export const metadata: Metadata = { title: 'Track your order', description: 'Check the status of your Waseem Garments order with your order number and phone number.', alternates: { canonical: '/track-order' } };

export default function TrackOrderPage() {
  return (
    <>
      <PageHero eyebrow="Where is my parcel?" title="Track your order" text="Enter your order number and the phone number you used at checkout." tone="stone" />
      <div className="container-wg max-w-2xl py-14">
        <TrackOrderForm />
      </div>
    </>
  );
}
