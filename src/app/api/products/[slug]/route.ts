import { fail, ok } from '@/lib/api';
import { getProductBySlug } from '@/lib/catalog';

/** GET /api/products/:slug — one product with its category and variants. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return fail(404, 'Product not found');
  return ok(product);
}
