'use client';

import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { ProductImage } from '@/components/product/product-image';
import { formatPrice } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';
import { FreeShippingMeter } from './cart-drawer';
import { QuantityStepper } from './quantity-stepper';
import { useStore } from './store-provider';

export function shippingFor(subtotal: number, settings: SiteSettings) {
  if (subtotal <= 0) return 0;
  return subtotal >= settings.freeShippingOver ? 0 : settings.shippingFee;
}

export function CartView({ settings }: { settings: SiteSettings }) {
  const { cart, ready, cartSubtotal, updateQuantity, removeFromCart } = useStore();
  const shipping = shippingFor(cartSubtotal, settings);

  if (!ready) return <div className="container-wg py-24 text-center text-ink-soft">Loading your bag…</div>;

  if (cart.length === 0) {
    return (
      <div className="container-wg flex flex-col items-center gap-5 py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-stone">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h2 className="text-3xl">Your bag is empty</h2>
        <p className="max-w-md text-ink-soft">Nothing in here yet. Start with what is new this week.</p>
        <Link href="/collections/new-in" className="btn btn-primary">
          Shop new in <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-wg grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
      <div className="card overflow-hidden">
        <FreeShippingMeter subtotal={cartSubtotal} settings={settings} />
        <ul className="divide-y-2 divide-dashed divide-line">
          {cart.map((line) => (
            <li key={line.variantId} className="flex gap-4 p-5 sm:gap-6">
              <Link href={`/product/${line.slug}`} className="shrink-0">
                <ProductImage src={line.image} alt={line.name} art={line.art} color={line.colorHex} sizes="120px" className="h-32 w-28 border border-line" />
              </Link>
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link href={`/product/${line.slug}`} className="font-display text-lg font-semibold hover:text-brand">
                    {line.name}
                  </Link>
                  <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                    <span className="h-3.5 w-3.5 rounded-full border border-ink" style={{ backgroundColor: line.colorHex }} />
                    {line.color} · Size {line.size}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{formatPrice(line.price, settings.currency)} each</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <QuantityStepper value={line.quantity} max={line.maxStock} onChange={(q) => updateQuantity(line.variantId, q)} small />
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-bold">{formatPrice(line.price * line.quantity, settings.currency)}</span>
                    <button type="button" onClick={() => removeFromCart(line.variantId)} className="rounded-full p-2 text-ink-soft hover:bg-stone hover:text-brand" aria-label={`Remove ${line.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="font-display text-2xl">Order summary</h2>
          <dl className="mt-5 space-y-3">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(cartSubtotal, settings.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="font-semibold">{shipping === 0 ? 'Free' : formatPrice(shipping, settings.currency)}</dd>
            </div>
            <div className="border-t border-line flex justify-between pt-4 font-display text-xl">
              <dt>Total</dt>
              <dd className="font-bold">{formatPrice(cartSubtotal + shipping, settings.currency)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full text-lg">
            Checkout <ArrowRight className="h-5 w-5" />
          </Link>
          <Link href="/shop" className="mt-4 block text-center text-sm font-semibold underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}
