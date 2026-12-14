import { ok } from '@/lib/api';
import { filterProducts, getProducts, type ShopQuery } from '@/lib/catalog';

/**
 * GET /api/products — public product list (JSON) for apps or integrations.
 * Query: q, category, department (women|men|kids|girls|boys|baby|unisex), season (summer|winter|festive|all), size, color, min, max, sort (new | popular | price-asc | price-desc), sale=1
 */
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const n = (k: string) => (sp.get(k) && Number.isFinite(Number(sp.get(k))) ? Number(sp.get(k)) : undefined);
  const query: ShopQuery = {
    q: sp.get('q') ?? undefined,
    category: sp.get('category') ?? undefined,
    department: sp.get('department') ?? undefined,
    season: sp.get('season') ?? undefined,
    size: sp.get('size') ?? undefined,
    color: sp.get('color') ?? undefined,
    min: n('min'),
    max: n('max'),
    sort: (sp.get('sort') as ShopQuery['sort']) ?? 'new',
    sale: sp.get('sale') === '1',
  };
  const products = filterProducts(await getProducts(), query);
  return ok(products, { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' } });
}
