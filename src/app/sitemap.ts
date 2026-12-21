import type { MetadataRoute } from 'next';
import { getPosts, getProducts } from '@/lib/catalog';
import { OPEN_COLLECTIONS } from '@/lib/collections';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

// Next.js writes image addresses into the XML as they are, so an "&" (as in ?w=900&q=80) would break the
// whole sitemap for Google. Escape them here.
const xmlEscape = (url: string) => url.replace(/&(?!amp;|lt;|gt;|quot;|apos;)/g, '&amp;').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, '%22').replace(/'/g, '%27');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);
  const now = new Date();
  const pages = ['/about', '/contact', '/blog', '/faq', '/size-guide', '/shipping-returns', '/track-order', '/privacy-policy', '/terms'];
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    ...OPEN_COLLECTIONS.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, lastModified: now, changeFrequency: 'daily' as const, priority: 0.9 })),
    ...products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.created_at,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      ...(p.images.length ? { images: p.images.slice(0, 3).map(xmlEscape) } : {}),
    })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.published_at ?? p.created_at, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
  ];
}
