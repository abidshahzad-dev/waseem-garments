import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/brand/decor';
import { WhatsappIcon } from '@/components/brand/social-icons';
import { ContactForm } from '@/components/store/contact-form';
import { getSettings } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Contact us',
  alternates: { canonical: '/contact' },
  description: 'Get in touch with Waseem Garments by phone, WhatsApp, email or visit our shop.',
};
export const revalidate = 60;

export default async function ContactPage() {
  const s = await getSettings();
  const wa = s.whatsapp.replace(/\D/g, '');
  const cards = [
    { Icon: Phone, title: 'Call us', value: s.phone, href: `tel:${s.phone.replace(/\s/g, '')}` },
    { Icon: WhatsappIcon, title: 'WhatsApp', value: 'Chat with our team', href: wa ? `https://wa.me/${wa}` : undefined },
    { Icon: Mail, title: 'Email', value: s.email, href: `mailto:${s.email}` },
    { Icon: MapPin, title: 'Visit the shop', value: s.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` },
  ];

  return (
    <>
      <PageHero eyebrow="Say hello" title="We’d love to hear from you" text="Questions about sizing, an order, or wholesale? Drop us a line." tone="stone" />
      <div className="container-wg grid gap-10 py-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="border-t border-line">
          {cards.map(({ Icon, title, value, href }) => (
            <a
              key={title}
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="flex items-center gap-4 border-b border-line py-5 transition hover:opacity-70"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-stone">
                <Icon className="h-6 w-6" />
              </span>
              <span>
                <span className="caps block">{title}</span>
                <span className="text-ink-soft">{value}</span>
              </span>
            </a>
          ))}
          <p className="flex items-center gap-2 pt-6 text-ink-soft">
            <Clock className="h-5 w-5 " strokeWidth={1.5} /> {s.openingHours}
          </p>
        </div>
        <div className="bg-stone p-6 sm:p-10">
          <h2 className="text-2xl sm:text-3xl">Send us a message</h2>
          <p className="mt-2 text-ink-soft">We usually reply within one working day.</p>
          <ContactForm />
        </div>
      </div>
    </>
  );
}
