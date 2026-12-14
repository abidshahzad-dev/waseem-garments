import { after } from 'next/server';
import { DEMO_PRODUCTS } from '@/lib/demo-data';
import { fail, ok, rateLimited, readJson } from '@/lib/api';
import { getSettings } from '@/lib/catalog';
import { sendOrderConfirmation } from '@/lib/order-email';
import { hasServiceRole, isSupabaseConfigured } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';
import { firstError, orderSchema } from '@/lib/validation';

/**
 * POST /api/orders — place an order.
 * Body: { customer: {...}, items: [{ variant_id, quantity }] }
 * Prices, stock and delivery fee are worked out in the database (place_order),
 * never trusted from the browser. The customer then gets an order confirmation email (lib/order-email.ts).
 */
export async function POST(request: Request) {
  if (rateLimited(request, 'orders', 8)) return fail(429, 'Too many attempts. Please wait a minute and try again.');

  const parsed = orderSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, firstError(parsed.error));
  const { customer, items } = parsed.data;

  // Demo mode: no database yet, so pretend the order went through.
  if (!isSupabaseConfigured()) {
    const settings = await getSettings();
    const variants = DEMO_PRODUCTS.flatMap((p) => p.variants.map((v) => ({ ...v, price: v.price ?? p.price })));
    let subtotal = 0;
    for (const item of items) {
      const v = variants.find((x) => x.id === item.variant_id);
      if (!v) return fail(409, 'An item in your bag is no longer available.');
      subtotal += v.price * item.quantity;
    }
    const shipping = subtotal >= settings.freeShippingOver ? 0 : settings.shippingFee;
    return ok({ order_number: `WG-DEMO-${Date.now().toString().slice(-5)}`, subtotal, shipping_fee: shipping, total: subtotal + shipping, demo: true }, { status: 201 });
  }

  if (!hasServiceRole()) return fail(503, 'Ordering is not set up yet (missing SUPABASE_SERVICE_ROLE_KEY).');

  // Merge duplicate lines of the same variant.
  const merged = new Map<string, number>();
  items.forEach((i) => merged.set(i.variant_id, (merged.get(i.variant_id) ?? 0) + i.quantity));

  const { data, error } = await createServiceClient().rpc('place_order', {
    customer,
    items: [...merged.entries()].map(([variant_id, quantity]) => ({ variant_id, quantity })),
  });

  if (error) {
    const msg = error.message ?? '';
    if (msg.includes('OUT_OF_STOCK:')) {
      return fail(409, `Sorry, ${msg.split('OUT_OF_STOCK:')[1]?.trim()} just sold out. Please update your bag.`);
    }
    if (msg.includes('ITEM_UNAVAILABLE')) return fail(409, 'An item in your bag is no longer available. Please remove it and try again.');
    console.error('place_order failed', msg);
    return fail(500, 'We could not place your order. Please try again or contact us on WhatsApp.');
  }

  // Email the customer their order confirmation after the response is sent, so checkout stays fast.
  const orderId = (data as { id?: string } | null)?.id;
  if (orderId) after(() => sendOrderConfirmation(orderId));

  return ok(data, { status: 201 });
}
