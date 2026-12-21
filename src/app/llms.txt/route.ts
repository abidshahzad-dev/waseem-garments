import { getCategories, getPosts, getProducts, getSettings } from '@/lib/catalog';
import { OPEN_COLLECTIONS } from '@/lib/collections';
import { formatPrice } from '@/lib/format';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';

/**
 * /llms.txt — a plain-text guide to the shop for AI assistants (ChatGPT, Claude, Perplexity, Gemini …),
 * following the llmstxt.org format. Built from the live catalogue and site settings, refreshed hourly.
 * Only public shop information: no dashboard, customer or order data.
 */

export const revalidate = 3600;

const line = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

export async function GET() {
  const [settings, categories, products, posts] = await Promise.all([getSettings(), getCategories(), getProducts(), getPosts()]);
  const price = (n: number) => formatPrice(n, settings.currency);

  const out: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `${SITE_NAME} is an online kidswear shop in Pakistan. Prices are in Pakistani rupees and include no hidden charges.`,
    `Delivery across Pakistan; cash on delivery and bank transfer are accepted.${
      settings.freeShippingOver ? ` Free delivery on orders over ${price(settings.freeShippingOver)}, otherwise ${price(settings.shippingFee)}.` : ''
    }`,
    '',
    '## Contact',
    '',
    ...[
      settings.phone && `- Phone: ${settings.phone}`,
      settings.whatsapp && `- WhatsApp: ${settings.whatsapp}`,
      settings.email && `- Email: ${settings.email}`,
      settings.address && `- Address: ${line(settings.address)}`,
      settings.openingHours && `- Hours: ${line(settings.openingHours)}`,
      settings.instagram && `- Instagram: ${settings.instagram}`,
      settings.facebook && `- Facebook: ${settings.facebook}`,
    ].filter(Boolean) as string[],
    '',
    '## Shop',
    '',
    `- [Shop all](${SITE_URL}/shop): every product, with filters for age, size, colour and price`,
    ...OPEN_COLLECTIONS.map((c) => `- [${c.name}](${SITE_URL}/collections/${c.slug}): ${line(c.seoDescription)}`),
    ...categories.map((c) => `- [${c.name}](${SITE_URL}/shop?category=${c.slug})${c.description ? `: ${line(c.description)}` : ''}`),
    '',
    '## Products',
    '',
    ...products.slice(0, 300).map((p) => {
      const sizes = [...new Set(p.variants.map((v) => v.size))].join(', ');
      const inStock = p.variants.some((v) => v.stock > 0);
      const was = p.compare_at_price && p.compare_at_price > p.price ? ` (was ${price(p.compare_at_price)})` : '';
      return `- [${p.name}](${SITE_URL}/product/${p.slug}): ${price(p.price)}${was}${sizes ? `; sizes ${sizes}` : ''}; ${inStock ? 'in stock' : 'sold out'}${
        p.short_description ? `. ${line(p.short_description)}` : ''
      }`;
    }),
    '',
    '## Help',
    '',
    `- [Size guide](${SITE_URL}/size-guide): sizes by age, height and chest for boys, girls and babies`,
    `- [Shipping & returns](${SITE_URL}/shipping-returns)`,
    `- [FAQ](${SITE_URL}/faq)`,
    `- [Track an order](${SITE_URL}/track-order)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [About us](${SITE_URL}/about)`,
    '',
    ...(posts.length ? ['## Journal', '', ...posts.slice(0, 50).map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})${p.excerpt ? `: ${line(p.excerpt)}` : ''}`), ''] : []),
    '## Optional',
    '',
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [Terms](${SITE_URL}/terms)`,
    `- [Privacy policy](${SITE_URL}/privacy-policy)`,
    '',
  ];

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
  });
}
