'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/format';
import type { CartLine, SiteSettings } from '@/lib/types';

interface LastOrder {
  order_number: string;
  name: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  paymentMethod: 'cod' | 'bank_transfer';
  items: CartLine[];
  demo?: boolean;
}

export function OrderSuccess({ orderNumber, settings }: { orderNumber: string; settings: SiteSettings }) {
  const [order, setOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('wg-last-order');
      const parsed = raw ? (JSON.parse(raw) as LastOrder) : null;
      if (parsed && parsed.order_number === orderNumber) setOrder(parsed);
    } catch {
      /* ignore */
    }
  }, [orderNumber]);

  const whatsapp = settings.whatsapp.replace(/\D/g, '');

  return (
    <div className="container-wg py-14 sm:py-20">
      <div className="relative mx-auto max-w-2xl">
        <div className=" bg-stone p-8 text-center sm:p-12">
          <div className="mx-auto flex h-20 w-20 animate-pop-in items-center justify-center rounded-full bg-brand text-white">
            <Check className="h-9 w-9" />
          </div>
          <h1 className="mt-6 text-4xl font-medium sm:text-5xl">Thank you{order?.name ? `, ${order.name.split(' ')[0]}` : ''}!</h1>
          <p className="mt-3 text-lg text-ink-soft">Your order is confirmed. We will call or WhatsApp you shortly to confirm the delivery details.</p>
          {orderNumber && (
            <p className="mt-6 inline-block bg-paper px-6 py-3 text-lg">
              Order number: <strong>{orderNumber}</strong>
            </p>
          )}
          {order?.demo && (
            <p className="mt-4 bg-sun/30 p-3 text-sm">Demo mode: Supabase is not connected yet, so this order was not saved.</p>
          )}

          {order && (
            <div className="mt-8 text-left">
              <ul className="divide-y divide-dashed divide-line">
                {order.items.map((i) => (
                  <li key={i.variantId} className="flex justify-between gap-4 py-2 text-sm">
                    <span>
                      {i.quantity} × {i.name} <span className="text-ink-soft">({i.color}, {i.size})</span>
                    </span>
                    <span className="font-semibold">{formatPrice(i.price * i.quantity, settings.currency)}</span>
                  </li>
                ))}
              </ul>
              <dl className="border-t border-line mt-3 space-y-1 pt-3 text-sm">
                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd>{order.shipping_fee ? formatPrice(order.shipping_fee, settings.currency) : 'Free'}</dd>
                </div>
                <div className="flex justify-between font-display text-lg font-bold">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total, settings.currency)}</dd>
                </div>
              </dl>
              {order.paymentMethod === 'bank_transfer' && (
                <div className="mt-5 bg-stone p-4 text-sm">
                  <p className="font-display font-semibold">Please complete your bank transfer</p>
                  <pre className="mt-2 font-sans whitespace-pre-wrap">{settings.bankDetails}</pre>
                </div>
              )}
            </div>
          )}

          <p className="mt-8 text-ink-soft">
            We will call or WhatsApp you on your number to confirm. Delivery usually takes 2–5 working days.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-primary">
              Keep shopping
            </Link>
            <Link href="/track-order" className="btn btn-light">
              Track order
            </Link>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi! I just placed order ${orderNumber}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-light"
              >
                WhatsApp us
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
