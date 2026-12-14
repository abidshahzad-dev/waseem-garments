import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHero } from '@/components/brand/decor';
import { getSettings } from '@/lib/catalog';
import { BRAND_PHOTOS } from '@/lib/stock-photos';

export const metadata: Metadata = {
  title: 'About us — our story',
  description: 'Waseem Garments is a Pakistani family workshop making clothes for boys, girls and babies from 0 to 12 years, cut in small runs and checked by hand.',
  alternates: { canonical: '/about' },
};
export const revalidate = 60;

const PRINCIPLES = [
  { title: 'Fabric first', text: 'Lawn, linen and cotton for the heat; wool blends, knits and fleece for the cold. We choose cloth for how it feels in our weather, not just how it looks on a hanger.' },
  { title: 'Cut in small runs', text: 'We make limited quantities of each style. It keeps quality in our hands, means fewer people wear the same thing, and wastes less.' },
  { title: 'Fit you can move in', text: 'Patterns are tried on real, growing children and adjusted until shoulders sit right, waists stay up and seams lie flat.' },
  { title: 'Checked by hand', text: 'Every piece is inspected, pressed and folded by our team before it is packed and sent to you.' },
];

export default async function AboutPage() {
  const settings = await getSettings();
  const paragraphs = settings.aboutText.split(/\n+/).filter(Boolean);

  return (
    <>
      <PageHero eyebrow="Our story" title="About Waseem Garments" tone="stone" />

      <section className="container-wg grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[4/5] overflow-hidden bg-sand">
          <Image src={settings.storyImage || BRAND_PHOTOS.story} alt="Inside a Waseem Garments store" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 className="text-[1.9rem] sm:text-[2.6rem]">{settings.aboutTitle}</h2>
          {paragraphs.map((p, i) => (
            <p key={i} className="mt-5 text-[17px] leading-relaxed text-ink-soft">
              {p}
            </p>
          ))}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/collections/new-in" className="btn btn-primary">
              Shop new in
            </Link>
            <Link href="/contact" className="btn btn-light">
              Visit or contact us
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-stone py-16 sm:py-24">
        <div className="container-wg">
          <h2 className="mb-12 text-center text-[1.75rem] sm:text-4xl">How we make clothes</h2>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="border-t border-ink pt-6">
                <span className="caps text-ink-soft">0{i + 1}</span>
                <h3 className="mt-3 text-xl">{p.title}</h3>
                <p className="mt-3 text-ink-soft">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-wg py-16 text-center sm:py-24">
        <h2 className="mx-auto max-w-2xl text-[1.75rem] sm:text-4xl">Questions about sizes, fabrics or bulk orders?</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] text-ink-soft">Message us on WhatsApp, call, or visit the shop. We usually reply within a working day.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn btn-primary">
            Contact us
          </Link>
          <Link href="/size-guide" className="btn btn-light">
            Size guide
          </Link>
        </div>
      </section>
    </>
  );
}
