import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/brand/decor';
import { ProductCard } from '@/components/product/product-card';
import { getCategories, getProducts, getSettings } from '@/lib/catalog';
import { OPEN_COLLECTIONS, getCollection } from '@/lib/collections';
import { breadcrumbJsonLd, itemListJsonLd, JsonLd } from '@/lib/seo';

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return OPEN_COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) return { title: 'Collection not found', robots: { index: false } };
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: `/collections/${c.slug}` },
  };
}

export default async function CollectionPage({ params }: Params) {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) notFound();

  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const items = products.filter(c.match).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const usedCategories = categories.filter((cat) => items.some((p) => p.category_id === cat.id));
  const deptParam = ['women', 'men', 'kids', 'girls', 'boys', 'baby'].includes(c.slug) ? `department=${c.slug}` : ['summer', 'winter', 'festive'].includes(c.slug) ? `season=${c.slug}` : '';

  return (
    <>
      <JsonLd
        data={[
          itemListJsonLd(c.name, items),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: c.name, path: `/collections/${c.slug}` },
          ]),
        ]}
      />
      <PageHero eyebrow={c.tagline} title={c.name} text={c.intro} tone={c.tone} />

      {usedCategories.length > 1 && (
        <nav className="border-b border-line" aria-label={`${c.name} categories`}>
          <div className="container-wg no-scrollbar flex gap-2 overflow-x-auto py-4 sm:justify-center">
            <span className="chip chip-active shrink-0">All</span>
            {usedCategories.map((cat) => (
              <Link key={cat.id} href={`/shop?${deptParam ? `${deptParam}&` : ''}category=${cat.slug}`} className="chip shrink-0">
                {cat.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <div className="container-wg py-10 sm:py-14">
        <div className="mb-8 flex items-center justify-between">
          <p className="text-[15px] text-ink-soft">
            <span className="font-medium text-ink">{items.length}</span> {items.length === 1 ? 'style' : 'styles'}
          </p>
          <Link href={`/shop${deptParam ? `?${deptParam}` : c.slug === 'sale' ? '?sale=1' : ''}`} className="caps border-b border-ink pb-0.5">
            Filter &amp; sort
          </Link>
        </div>
        {items.length === 0 ? (
          <div className="bg-stone p-12 text-center">
            <p className="text-2xl">New styles are on their way</p>
            <p className="mt-2 text-ink-soft">This edit is being restocked. Have a look at what is new meanwhile.</p>
            <Link href="/collections/new-in" className="btn btn-primary mt-6">
              Shop new in
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} currency={settings.currency} priority={i < 4} />
            ))}
          </div>
        )}
      </div>

      {/* Other collections — internal links help shoppers and search engines */}
      <section className="container-wg border-t border-line pt-12" aria-label="More collections">
        <p className="caps mb-5 text-center text-ink-soft">Explore more</p>
        <div className="flex flex-wrap justify-center gap-2">
          {OPEN_COLLECTIONS.filter((x) => x.slug !== c.slug).map((x) => (
            <Link key={x.slug} href={`/collections/${x.slug}`} className="chip">
              {x.name}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
