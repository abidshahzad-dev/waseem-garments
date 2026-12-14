import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionHeading } from '@/components/brand/decor';
import { ProductCard } from '@/components/product/product-card';
import { ProductDetail } from '@/components/product/product-detail';
import { getProductBySlug, getProducts, getSettings } from '@/lib/catalog';
import { breadcrumbJsonLd, JsonLd, productJsonLd } from '@/lib/seo';
import type { Product } from '@/lib/types';

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

const DEPT: Record<Product['department'], { label: string; href: string }> = {
  women: { label: 'Women', href: '/collections/women' },
  men: { label: 'Men', href: '/collections/men' },
  unisex: { label: 'Unisex', href: '/shop?department=unisex' },
  girls: { label: 'Girls', href: '/collections/girls' },
  boys: { label: 'Boys', href: '/collections/boys' },
  baby: { label: 'Baby', href: '/collections/baby' },
};

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found', robots: { index: false } };
  const description = (product.short_description ?? product.description ?? '').slice(0, 155);
  return {
    title: `${product.name} — ${DEPT[product.department].label}`,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description,
      url: `/product/${product.slug}`,
      ...(product.images[0] ? { images: [{ url: product.images[0], alt: product.name }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const [product, all, settings] = await Promise.all([getProductBySlug(slug), getProducts(), getSettings()]);
  if (!product) notFound();

  const dept = DEPT[product.department];
  const sameDept = (p: Product) => DEPT[p.department].label === dept.label;
  const related = [
    ...all.filter((p) => p.id !== product.id && p.category_id === product.category_id),
    ...all.filter((p) => p.id !== product.id && p.category_id !== product.category_id && sameDept(p)),
  ].slice(0, 4);

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: dept.label, path: dept.href },
    ...(product.category ? [{ name: product.category.name, path: `/shop?category=${product.category.slug}` }] : []),
    { name: product.name, path: `/product/${product.slug}` },
  ];

  return (
    <>
      <JsonLd data={[productJsonLd(product), breadcrumbJsonLd(crumbs)]} />
      <div className="container-wg pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i === crumbs.length - 1 ? (
                  <span className="text-ink" aria-current="page">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className="hover:text-ink hover:underline">
                    {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <ProductDetail product={product} settings={settings} />

      {related.length > 0 && (
        <section className="container-wg pt-20">
          <SectionHeading title="Wear it with" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} currency={settings.currency} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
