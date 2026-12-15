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
import { photo } from '@/lib/settings';
import { isOpenDepartment } from '@/lib/store-config';
import type { GarmentArt as Art, Product, SiteSettings } from '@/lib/types';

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

/** Department tiles. Text and photos come from Dashboard -> Site settings -> Home page. */
const departmentsFor = (s: SiteSettings) =>
  [
    { dept: 'boys', label: 'Boys', text: s.deptBoysText, href: '/collections/boys', photo: photo(s, 'deptBoysImage') },
    { dept: 'girls', label: 'Girls', text: s.deptGirlsText, href: '/collections/girls', photo: photo(s, 'deptGirlsImage') },
    { dept: 'baby', label: 'Baby', text: s.deptBabyText, href: '/collections/baby', photo: photo(s, 'deptBabyImage') },
    { dept: 'women', label: 'Women', text: s.deptWomenText, href: '/collections/women', photo: photo(s, 'deptWomenImage') },
    { dept: 'men', label: 'Men', text: s.deptMenText, href: '/collections/men', photo: photo(s, 'deptMenImage') },
  ].filter((d) => isOpenDepartment(d.dept) && d.photo);

/** Boys spotlight: the sub-groups shown as tabs. */
const BOYS_GROUPS = [
  { label: 'Eastern', categories: ['eastern'] },
  { label: 'Shirts & tees', categories: ['shirts-polos', 't-shirts', 'co-ords'] },
  { label: 'Jeans & shorts', categories: ['jeans-trousers'] },
  { label: 'Winter layers', categories: ['jackets-hoodies', 'sweaters'] },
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

  const DEPARTMENTS = departmentsFor(settings);
  const BOYS_AGES = ([1, 2, 3] as const)
    .map((n) => ({ label: settings[`boysAge${n}Label`], text: settings[`boysAge${n}Text`], size: settings[`boysAge${n}Size`] }))
    .filter((a) => a.label.trim());
  const fill = (text: string) =>
    text.replaceAll('{free}', formatPrice(settings.freeShippingOver, settings.currency)).replaceAll('{fee}', formatPrice(settings.shippingFee, settings.currency)).replaceAll('{hours}', settings.openingHours);
  const services = [
    { Icon: Wallet, title: settings.service1Title, text: fill(settings.service1Text) },
    { Icon: Truck, title: settings.service2Title, text: fill(settings.service2Text) },
    { Icon: RefreshCcw, title: settings.service3Title, text: fill(settings.service3Text) },
    { Icon: MessageCircle, title: settings.service4Title, text: fill(settings.service4Text) },
  ];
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
        title={settings.newInTitle}
        text={settings.newInText || undefined}
        currency={settings.currency}
        tabs={DEPARTMENTS.map((d) => ({ label: d.label, href: `/shop?department=${d.dept}&sort=new`, products: of(d.dept) })).filter((t) => t.products.length > 0)}
      />

      {/* Boys spotlight */}
      {boysTabs.length > 0 && (
        <section className="bg-stone py-14 sm:py-20" aria-labelledby="boys-heading">
          <div className="container-wg grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image src={photo(settings, 'boysImage')} alt={settings.boysTitle} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="text-center lg:text-left">
              {settings.boysEyebrow && <p className="caps text-ink-soft">{settings.boysEyebrow}</p>}
              <h2 id="boys-heading" className="display mt-3 text-[2.2rem] sm:text-5xl">
                {settings.boysTitle}
              </h2>
              <p className="mt-5 max-w-lg text-ink-soft max-lg:mx-auto">{settings.boysText}</p>
              <div className={`mt-8 grid gap-3 ${BOYS_AGES.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                {BOYS_AGES.map((a) => (
                  <Link key={a.label} href={a.size ? `/shop?department=boys&size=${encodeURIComponent(a.size)}` : '/shop?department=boys'} className="group border border-line bg-paper p-4 text-left transition hover:border-ink">
                    <span className="caps block">{a.label}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{a.text}</span>
                  </Link>
                ))}
              </div>
              <Link href="/collections/boys" className="btn btn-primary mt-8">
                {settings.boysButton}
              </Link>
            </div>
          </div>
        </section>
      )}
      {boysTabs.length > 0 && <ProductRail title="Shop the boys edit" text="Pick a category to see the whole range." currency={settings.currency} tabs={boysTabs} />}

      {/* Categories */}
      <section className="container-wg pb-6" aria-labelledby="cat-heading">
        <h2 id="cat-heading" className="mb-8 text-center text-[1.75rem] sm:text-4xl">
          {settings.categoriesTitle}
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
        <SeasonBanner href={settings.winterLink} title={settings.winterTitle} text={settings.winterText} photo={photo(settings, 'winterImage')} />
        <SeasonBanner href={settings.summerLink} title={settings.summerTitle} text={settings.summerText} photo={photo(settings, 'summerImage')} />
      </section>

      {winter.length > 0 && (
        <ProductRail title="Layer up for winter" currency={settings.currency} tabs={[{ label: 'Winter', href: '/collections/winter', products: winter }]} />
      )}

      {/* Festive banner */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="bg-weave-light absolute inset-0" />
        <div className="container-wg relative grid items-center gap-8 py-16 md:grid-cols-2 md:py-24">
          <div className="text-center md:text-left">
            {settings.festiveEyebrow && <p className="caps text-white/70">{settings.festiveEyebrow}</p>}
            <h2 className="display mt-4 text-[2.6rem] text-white sm:text-6xl">{settings.festiveTitle}</h2>
            <p className="mt-5 max-w-md text-white/80 max-md:mx-auto">{settings.festiveText}</p>
            <Link href={settings.festiveLink} className="btn btn-white mt-8">
              {settings.festiveButton}
            </Link>
          </div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden">
            <Image src={photo(settings, 'festiveImage')} alt={settings.festiveTitle} fill sizes="(min-width:768px) 40vw, 90vw" className="object-cover" />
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
            {settings.journalText && <p className="mt-3 max-w-xl text-ink-soft">{settings.journalText}</p>}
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
        {services.map(({ Icon, title, text }, i) => (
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
  if (!title.trim() || !photo) return null;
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
