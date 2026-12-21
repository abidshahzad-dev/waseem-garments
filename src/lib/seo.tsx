import type { Post, Product, SiteSettings } from './types';

/**
 * Live address of the shop, used for canonical links, the sitemap, robots.txt and llms.txt.
 * Set NEXT_PUBLIC_SITE_URL (e.g. https://waseemgarments.com) in Vercel. Without it, the Vercel
 * production address is used, so Google never sees "localhost" links.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');
export const SITE_NAME = 'Waseem Garments';
export const SITE_DESCRIPTION =
  'Kids clothes made in Pakistan for boys, girls and babies (0–12 years): Eid kurta shalwar and waistcoats, frocks, kurtis, shirts, jeans and winter jackets. Cash on delivery nationwide.';

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Renders a JSON-LD block. "<" is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function organizationJsonLd(s: SiteSettings) {
  const sameAs = [s.instagram, s.facebook, s.tiktok].filter((u) => u && !/^https?:\/\/(www\.)?(instagram|facebook|tiktok)\.com\/?$/.test(u));
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': absoluteUrl('/#store'),
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/brand/logo.png'),
    image: absoluteUrl('/opengraph-image'),
    description: SITE_DESCRIPTION,
    telephone: s.phone,
    email: s.email,
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'PK' },
    openingHours: s.openingHours,
    priceRange: 'Rs 1,500 – Rs 20,000',
    currenciesAccepted: 'PKR',
    paymentAccepted: 'Cash, Bank transfer',
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'en-PK',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

export function productJsonLd(p: Product) {
  const prices = p.variants.map((v) => v.price ?? p.price);
  const low = Math.min(p.price, ...prices);
  const high = Math.max(p.price, ...prices);
  const inStock = p.variants.some((v) => v.stock > 0);
  const colors = [...new Set(p.variants.map((v) => v.color))];
  const audience =
    p.department === 'women' ? 'female' : p.department === 'men' ? 'male' : p.department === 'girls' ? 'female' : p.department === 'boys' ? 'male' : 'unisex';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description ?? p.short_description ?? undefined,
    url: absoluteUrl(`/product/${p.slug}`),
    image: p.images.length ? p.images : [absoluteUrl(`/product/${p.slug}/opengraph-image`)],
    sku: p.variants[0]?.sku ?? p.id,
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: p.category?.name,
    color: colors.join(', '),
    material: p.fabric ?? undefined,
    audience: { '@type': 'PeopleAudience', suggestedGender: audience, ...(['girls', 'boys', 'baby'].includes(p.department) ? { suggestedMaxAge: 12 } : { suggestedMinAge: 18 }) },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'PKR',
      lowPrice: low,
      highPrice: high,
      offerCount: p.variants.length,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': absoluteUrl('/#store') },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 5, unitCode: 'DAY' },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'PK',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
      },
    },
  };
}

export function articleJsonLd(post: Post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.cover_image ? [post.cover_image] : [absoluteUrl('/opengraph-image')],
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.published_at ?? post.created_at,
    author: { '@type': 'Organization', name: post.author ?? SITE_NAME },
    publisher: { '@id': absoluteUrl('/#store') },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    keywords: post.tags.join(', '),
  };
}

export function itemListJsonLd(name: string, products: Product[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(`/product/${p.slug}`), name: p.name })),
    },
  };
}

export function faqJsonLd(faqs: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}
