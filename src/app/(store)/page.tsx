import { MessageCircle, RefreshCcw, Truck, Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PostCard } from '@/components/blog/post-card';
import { GarmentArt } from '@/components/brand/garment-art';
import { HeroSlider, type Slide } from '@/components/home/hero-slider';
import { ProductRail } from '@/components/home/product-rail';
import { tint } from '@/components/product/product-image';
import { getCategories, getPosts, getProducts, getSettings, matchesDepartment } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { BRAND_PHOTOS } from '@/lib/stock-photos';
import { isOpenDepartment } from '@/lib/store-config';
import type { GarmentArt as Art, Product } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const CATEGORY_ART: Record<string, { art: Art; color: string }> = {
  eastern: { art: 'kurta', color: '#F3E6D8' },
  'shirts-polos': { art: 'shirt', color: '#FFFFFF' },
  't-shirts': { art: 'tee', color: '#F6D58E' },
  'jeans-trousers': { art: 'trousers', color: '#5C7BA6' },
  frocks: { art: 'frock', color: '#D98C9E' },
  'co-ords': { art: 'set', color: '#C7D3EE' },
  'jackets-hoodies': { art: 'hoodie', color: '#9C7A55' },
  sweaters: { art: 'sweater', color: '#B9A6CF' },
  babywear: { art: 'romper', color: '#F6D58E' },
};

const DEPARTMENTS = [
  { dept: 'boys', label: 'Boys', text: 'Kurta shalwar, shirts, jeans & jackets · 2–12 years', href: '/collections/boys', photo: BRAND_PHOTOS.deptBoys },
  { dept: 'girls', label: 'Girls', text: 'Kurtis, frocks, gharara sets & knits · 2–12 years', href: '/collections/girls', photo: BRAND_PHOTOS.deptGirls },
  { dept: 'baby', label: 'Baby', text: 'First kurtas, rompers & knits · 0–24 months', href: '/collections/baby', photo: BRAND_PHOTOS.deptBaby },
  { dept: 'women', label: 'Women', text: 'Co-ords, kurtas, dresses & coats', href: '/collections/women', photo: BRAND_PHOTOS.deptWomen },
  { dept: 'men', label: 'Men', text: 'Kurta shalwar, shirts & blazers', href: '/collections/men', photo: BRAND_PHOTOS.deptMen },
].filter((d) => isOpenDepartment(d.dept));

/** Boys spotlight: the sub-groups shown as tabs. */
const BOYS_GROUPS = [
  { label: 'Eastern', categories: ['eastern'] },
  { label: 'Shirts & tees', categories: ['shirts-polos', 't-shirts', 'co-ords'] },
  { label: 'Jeans & shorts', categories: ['jeans-trousers'] },
  { label: 'Winter layers', categories: ['jackets-hoodies', 'sweaters'] },
];

const BOYS_AGES = [
  { label: '2–4 years', text: 'Soft waists, easy snaps, room to grow', size: '3Y' },
  { label: '5–8 years', text: 'Matching-Abbu kurtas, polos & jeans', size: '6Y' },
  { label: '9–12 years', text: 'Sharper cuts, Oxford shirts & puffers', size: '10Y' },
];

const newest = (list: Product[]) => [...list].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10);

export default async function HomePage() {
  const [settings, categories, products, posts] = await Promise.all([getSettings(), getCategories(), getProducts(), getPosts()]);

  const slides: Slide[] = ([1, 2, 3] as const)
    .map((n) => ({
      image: settings[`slide${n}Image` as const],
      title: settings[`slide${n}Title` as const],
      text: settings[`slide${n}Text` as const],
      button: settings[`slide${n}Button` as const],
      link: settings[`slide${n}Link` as const],
    }))
    .filter((s) => s.title.trim());

  const of = (dept: string) => newest(products.filter((p) => matchesDepartment(p, dept)));
  const winter = products.filter((p) => p.season === 'winter');
  const boys = products.filter((p) => p.department === 'boys');
  const catSlug = new Map(categories.map((c) => [c.id, c.slug]));
  const boysTabs = BOYS_GROUPS.map((g) => ({
    label: g.label,
    href: `/shop?department=boys&category=${g.categories[0]}`,
    products: boys.filter((p) => g.categories.includes(catSlug.get(p.category_id ?? '') ?? '')),
  })).filter((t) => t.products.length > 0);
  const festive = products.filter((p) => p.season === 'festive');

  return (
    <>
      <h1 className="sr-only">Waseem Garments — kids clothes for boys, girls and babies in Pakistan</h1>
      <HeroSlider slides={slides} />

      {/* Welcome line */}
      <section className="container-wg py-14 text-center sm:py-20">
        <h2 className="mx-auto max-w-3xl text-[1.75rem] sm:text-[2.6rem]">{settings.heroTitle}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-ink-soft sm:text-[17px]">{settings.heroSubtitle}</p>
      </section>

      {/* Departments */}
      <section className={`container-wg grid gap-4 sm:gap-5 ${DEPARTMENTS.length > 3 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-3'}`} aria-label="Shop by department">
        {DEPARTMENTS.map((d) => (
          <Link key={d.label} href={d.href} className="group relative block aspect-[4/5] overflow-hidden bg-stone">
            <Image src={d.photo} alt={`${d.label} clothing`} fill sizes="(min-width:640px) 33vw, 100vw" className="object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-8 text-center text-white">
              <span className="display text-3xl text-white sm:text-4xl">{d.label}</span>
              <span className="mt-2 text-sm text-white/85">{d.text}</span>
              <span className="caps mt-4 border-b border-white pb-0.5">Shop now</span>
            </div>
          </Link>
        ))}
      </section>

      <ProductRail
        title="New arrivals"
        text="Fresh from our cutting tables. New styles every week, in small runs."
        currency={settings.currency}
        tabs={DEPARTMENTS.map((d) => ({ label: d.label, href: `/shop?department=${d.dept}&sort=new`, products: of(d.dept) })).filter((t) => t.products.length > 0)}
      />

      {/* Boys spotlight */}
      {boysTabs.length > 0 && (
        <section className="bg-stone py-14 sm:py-20" aria-labelledby="boys-heading">
          <div className="container-wg grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image src={BRAND_PHOTOS.boysSpotlight} alt="Boy in a white shirt" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="text-center lg:text-left">
              <p className="caps text-ink-soft">The boys shop · 2–12 years</p>
              <h2 id="boys-heading" className="display mt-3 text-[2.2rem] sm:text-5xl">
                Everything for boys under 12
              </h2>
              <p className="mt-5 max-w-lg text-ink-soft max-lg:mx-auto">
                From Eid kurta shalwar and waistcoat sets to school-day polos, adjustable-waist jeans and warm puffers. Cut for how boys actually move: knees reinforced, collars soft, waists that stay up.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {BOYS_AGES.map((a) => (
                  <Link key={a.label} href={`/shop?department=boys&size=${a.size}`} className="group border border-line bg-paper p-4 text-left transition hover:border-ink">
                    <span className="caps block">{a.label}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{a.text}</span>
                  </Link>
                ))}
              </div>
              <Link href="/collections/boys" className="btn btn-primary mt-8">
                Shop all boys
              </Link>
            </div>
          </div>
        </section>
      )}
      {boysTabs.length > 0 && <ProductRail title="Shop the boys edit" text="Pick a category to see the whole range." currency={settings.currency} tabs={boysTabs} />}

      {/* Categories */}
      <section className="container-wg pb-6" aria-labelledby="cat-heading">
        <h2 id="cat-heading" className="mb-8 text-center text-[1.75rem] sm:text-4xl">
          Shop by category
        </h2>
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-5 sm:px-0 lg:grid-cols-9">
          {categories.map((c) => {
            const a = CATEGORY_ART[c.slug] ?? { art: 'tee' as Art, color: '#FFFFFF' };
            return (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className="group w-[38%] shrink-0 snap-start sm:w-auto">
                <div className="relative aspect-[3/4] overflow-hidden" style={{ backgroundColor: c.image_url ? '#F5F4F1' : tint(c.color ?? '#E6E1D6', 0.35) }}>
                  {c.image_url ? (
                    <Image src={c.image_url} alt="" fill sizes="(min-width:1024px) 12vw, 40vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  ) : (
                    <GarmentArt art={a.art} color={a.color} className="absolute top-[12%] left-1/2 h-[76%] w-[74%] -translate-x-1/2 transition duration-700 group-hover:scale-105" />
                  )}
                </div>
                <p className="caps mt-3 text-center text-[12px] sm:text-[13px]">{c.name}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Seasons */}
      <section className="container-wg grid gap-4 pt-14 sm:pt-20 md:grid-cols-2 md:gap-5" aria-label="Seasonal edits">
        <SeasonBanner
          href="/collections/winter"
          title="Winter edit"
          text="Puffers, fleece hoodies, soft knits and khaddar."
          photo={BRAND_PHOTOS.seasonWinter}
        />
        <SeasonBanner
          href="/collections/summer"
          title="Summer edit"
          text="Lawn kurtis, cotton kurta pajama, polos and shorts."
          photo={BRAND_PHOTOS.seasonSummer}
        />
      </section>

      {winter.length > 0 && (
        <ProductRail title="Layer up for winter" currency={settings.currency} tabs={[{ label: 'Winter', href: '/collections/winter', products: winter }]} />
      )}

      {/* Festive banner */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="bg-weave-light absolute inset-0" />
        <div className="container-wg relative grid items-center gap-8 py-16 md:grid-cols-2 md:py-24">
          <div className="text-center md:text-left">
            <p className="caps text-white/70">Eid · Mehndi · Wedding season</p>
            <h2 className="display mt-4 text-[2.6rem] text-white sm:text-6xl">The Eid edit</h2>
            <p className="mt-5 max-w-md text-white/80 max-md:mx-auto">
              Kurta shalwar and waistcoat sets for boys, gharara suits and festive frocks for girls, and soft first-Eid kurtas for babies. Matching outfits for brothers and sisters, lined so they stay comfortable all day.
            </p>
            <Link href="/collections/festive" className="btn btn-white mt-8">
              Shop Eid wear
            </Link>
          </div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden">
            <Image src={BRAND_PHOTOS.festive} alt="Boy in festive kurta with flower garlands" fill sizes="(min-width:768px) 40vw, 90vw" className="object-cover" />
          </div>
        </div>
      </section>

      {festive.length > 0 && (
        <ProductRail title="Dressed for the occasion" currency={settings.currency} tabs={[{ label: 'Festive', href: '/collections/festive', products: festive }]} />
      )}

      {/* Journal */}
      {posts.length > 0 && (
        <section className="container-wg pt-6 pb-4" aria-labelledby="journal-heading">
          <div className="mb-8 flex flex-col items-center text-center">
            <h2 id="journal-heading" className="text-[1.75rem] sm:text-4xl">
              The journal
            </h2>
            <p className="mt-3 max-w-xl text-ink-soft">Eid outfit guides, sizing tips and how to dress kids for every season.</p>
          </div>
          <div className="grid gap-x-5 gap-y-10 md:grid-cols-3">
            {posts.slice(0, 3).map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Services */}
      <section className="container-wg mt-16 grid grid-cols-2 border-y border-line lg:grid-cols-4" aria-label="Our services">
        {[
          { Icon: Wallet, title: 'Cash on delivery', text: 'Pay when it arrives, anywhere in Pakistan.' },
          { Icon: Truck, title: 'Nationwide delivery', text: `Free over ${formatPrice(settings.freeShippingOver, settings.currency)}. 2–5 working days.` },
          { Icon: RefreshCcw, title: '7-day exchange', text: 'Wrong size? Swap it within a week.' },
          { Icon: MessageCircle, title: 'Help on WhatsApp', text: settings.openingHours },
        ].map(({ Icon, title, text }, i) => (
          <div key={title} className={`flex flex-col items-center px-4 py-10 text-center ${i % 2 ? '' : 'border-r border-line'} ${i === 1 ? 'lg:border-r' : ''} ${i < 2 ? 'max-lg:border-b' : ''}`}>
            <Icon className="h-6 w-6" strokeWidth={1.4} />
            <h3 className="caps mt-4">{title}</h3>
            <p className="mt-2 max-w-[16rem] text-sm text-ink-soft">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}

function SeasonBanner({ href, title, text, photo }: { href: string; title: string; text: string; photo: string }) {
  return (
    <Link href={href} className="group relative block aspect-[5/4] overflow-hidden bg-stone sm:aspect-[4/3]">
      <Image src={photo} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-1000 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-8 text-center text-white">
        <span className="display text-3xl text-white sm:text-4xl">{title}</span>
        <span className="mt-2 text-sm text-white/85">{text}</span>
        <span className="caps mt-4 border-b border-white pb-0.5">Shop now</span>
      </div>
    </Link>
  );
}
