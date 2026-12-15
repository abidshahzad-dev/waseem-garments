import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/brand/decor';
import { getSettings } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { faqJsonLd, JsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'FAQs — orders, delivery, sizes & exchanges',
  description: 'Answers to common questions about ordering from Waseem Garments: cash on delivery, delivery times and fees, sizing for boys, girls and babies, and exchanges.',
  alternates: { canonical: '/faq' },
};
export const revalidate = 60;

export default async function FaqPage() {
  const s = await getSettings();
  const builtIn: [string, string][] = [
    ['Do you offer cash on delivery?', 'Yes. Cash on delivery is available across Pakistan, and you can also pay by bank transfer at checkout.'],
    ['How much is delivery and how long does it take?', `Delivery costs ${formatPrice(s.shippingFee, s.currency)} and is free on orders over ${formatPrice(s.freeShippingOver, s.currency)}. Most orders arrive in 2–5 working days; remote areas can take a little longer.`],
    ['How do I find my size?', 'Every product page links to our size guide, with separate charts for kids (2–12 years) and babies (0–24 months). Go by your child’s height rather than age, and if they are between sizes, choose the bigger one so it lasts longer.'],
    ['Can I exchange an item?', 'Yes. Unworn items with their tags can be exchanged for another size or style within 7 days of delivery. Message us on WhatsApp with your order number to start an exchange.'],
    ['Are your summer fabrics breathable?', 'Our summer edit uses lawn, linen, linen blends and crinkle cotton — chosen for airflow and quick drying in hot, humid weather.'],
    ['Do your winter pieces suit a Pakistani winter?', 'They are made for it: wool-blend coats for cold evenings, rib knits for layering, and brushed fleece that stays soft after washing. Northern cities may want to layer a knit under a coat.'],
    ['How do I track my order?', 'Use the Track Order page with your order number and phone number, or message us on WhatsApp.'],
    ['Do you take bulk or corporate orders?', 'Yes — for events, uniforms, schools and retailers. Contact us with the styles and quantities you need.'],
  ];
  // Dashboard -> Site settings -> FAQs: blocks separated by an empty line, first line is the question.
  const custom = s.faqText
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim().split('\n'))
    .filter((lines) => lines.length > 1 && lines[0].trim())
    .map((lines): [string, string] => [lines[0].trim(), lines.slice(1).join(' ').trim()]);
  const faqs = custom.length ? custom : builtIn;

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero eyebrow="Help centre" title="Frequently asked questions" tone="stone" />
      <div className="container-wg max-w-3xl py-14">
        <div className="border-t border-line">
          {faqs.map(([q, a], i) => (
            <details key={q} className="group border-b border-line" open={i === 0}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-medium">
                {q}
                <span className="text-2xl leading-none font-light transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="pb-6 text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
        <p className="pt-10 text-center text-ink-soft">
          Still need help?{' '}
          <Link href="/contact" className="font-medium text-ink underline underline-offset-4">
            Contact our team
          </Link>
        </p>
      </div>
    </>
  );
}
