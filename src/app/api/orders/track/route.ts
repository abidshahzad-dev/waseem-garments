import { fail, ok, rateLimited, readJson } from '@/lib/api';
import { hasServiceRole } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';
import { firstError, trackSchema } from '@/lib/validation';

const digits = (s: string) => s.replace(/\D/g, '').slice(-10);

/**
 * POST /api/orders/track — look up an order's status.
 * The shopper must give both the order number and the phone used at checkout,
 * so nobody can read other people's orders by guessing numbers.
 */
export async function POST(request: Request) {
  if (rateLimited(request, 'track', 10)) return fail(429, 'Too many attempts. Please wait a minute.');
  const parsed = trackSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, firstError(parsed.error));
  if (!hasServiceRole()) return fail(503, 'Order tracking is not connected yet.');

  const { orderNumber, phone } = parsed.data;
  const { data } = await createServiceClient()
    .from('orders')
    .select('order_number, status, payment_status, phone, total, created_at, updated_at, city, items:order_items(product_name, size, color, quantity)')
    .eq('order_number', orderNumber.toUpperCase())
    .maybeSingle();

  if (!data || digits(data.phone) !== digits(phone)) {
    return fail(404, 'We could not find an order with that number and phone.');
  }
  const { phone: _phone, ...safe } = data;
  return ok(safe);
}
