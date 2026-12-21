import type { Metadata } from 'next';
import Link from 'next/link';
import { TrackSearch } from '@/components/store/analytics-tracker';
import { PageHero } from '@/components/brand/decor';
import { ProductCard } from '@/components/product/product-card';
import { ShopFilters, SortSelect } from '@/components/product/shop-filters';
import { filterProducts, getCategories, getProducts, getSettings, type ShopQuery } from '@/lib/catalog';
import { sortSizes } from '@/lib/format';

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);

const DEPT_TITLES: Record<string, string> = { women: 'Women', men: 'Men', kids: 'Kids', girls: 'Girls', boys: 'Boys', baby: 'Baby', unisex: 'Unisex' };
const SEASON_TITLES: Record<string, string> = { summer: 'Summer', winter: 'Winter', festive: 'Festive', all: 'All-season' };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.keys(sp).some((k) => k !== 'sort');
  return {
    title: 'Shop all kids clothes — boys, girls & baby',
    description:
      'Shop all Waseem Garments kidswear: boys kurta shalwar, shirts, polos and jeans, girls frocks and kurtis, baby sets, jackets and knits. Filter by size, colour, season and price.',
    alternates: { canonical: '/shop' },
    // Filtered views are useful for people but duplicate content for search engines.
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export const revalidate = 60;

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const query: ShopQuery = {
    q: one(sp.q),
    category: one(sp.category),
    department: one(sp.department),
    season: one(sp.season),
    size: one(sp.size),
    color: one(sp.color),
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    sort: (one(sp.sort) as ShopQuery['sort']) ?? 'new',
    sale: one(sp.sale) === '1',
  };

  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const results = filterProducts(products, query);

  const sizes = sortSizes([...new Set(products.flatMap((p) => p.variants.map((v) => v.size)))]);
  const colorMap = new Map<string, string>();
  products.forEach((p) => p.variants.forEach((v) => colorMap.has(v.color) || colorMap.set(v.color, v.color_hex)));
  const colors = [...colorMap.entries()].map(([name, hex]) => ({ name, hex }));

  const activeCategory = categories.find((c) => c.slug === query.category);
  const parts = [query.season && SEASON_TITLES[query.season], query.department && DEPT_TITLES[query.department], activeCategory?.name].filter(Boolean);
  const title = query.q ? `Results for “${query.q}”` : parts.length ? parts.join(' ') : query.sale ? 'On sale' : 'Shop all';

  return (
    <>
      {query.q && <TrackSearch query={query.q} results={results.length} />}
      <PageHero
        eyebrow={query.q ? 'Search' : 'The shop'}
        title={title}
        text={activeCategory?.description ?? 'Every style we make for boys, girls and babies, from newborn to 12 years. Filter by who it is for, the season, size, colour and price.'}
        tone="stone"
      />
      <div className="container-wg py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
          <ShopFilters categories={categories} sizes={sizes} colors={colors} currency={settings.currency} />
          <div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] text-ink-soft">
                <span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? 'style' : 'styles'}
              </p>
              <SortSelect />
            </div>
            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-4 bg-stone p-12 text-center">
                <p className="text-2xl font-medium">Nothing matches that yet</p>
                <p className="max-w-md text-ink-soft">Try removing a filter, or search for something else.</p>
                <Link href="/shop" className="btn btn-primary">
                  Clear all filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
                {results.map((p, i) => (
                  <ProductCard key={p.id} product={p} currency={settings.currency} priority={i < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
