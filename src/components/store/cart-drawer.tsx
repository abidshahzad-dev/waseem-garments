'use client';

import { ShoppingBag, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { ProductImage } from '@/components/product/product-image';
import { formatPrice } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';
import { QuantityStepper } from './quantity-stepper';
import { useStore } from './store-provider';

export function CartDrawer({ settings }: { settings: SiteSettings }) {
  const { cart, cartOpen, setCartOpen, cartSubtotal, updateQuantity, removeFromCart } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCartOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Your bag">
      <div className="absolute inset-0 bg-ink/50" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] animate-pop-in flex-col bg-paper">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="text-xl font-medium">Your bag {cart.length > 0 && <span className="font-sans text-base font-medium text-ink-soft">({cart.reduce((n, l) => n + l.quantity, 0)})</span>}</h2>
          <button type="button" onClick={() => setCartOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-stone" aria-label="Close bag">
            <X className="h-5 w-5" />
          </button>
        </div>

        <FreeShippingMeter subtotal={cartSubtotal} settings={settings} />

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="h-10 w-10 text-ink-soft" />
            <p className="text-xl font-medium" style={{ fontStretch: '110%' }}>
              Your bag is empty
            </p>
            <p className="text-ink-soft">Have a look at what is new this week.</p>
            <Link href="/collections/new-in" onClick={() => setCartOpen(false)} className="btn btn-primary mt-3">
              Shop new in
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cart.map((line) => (
                <li key={line.variantId} className="flex gap-4 py-5">
                  <Link href={`/product/${line.slug}`} onClick={() => setCartOpen(false)} className="shrink-0">
                    <ProductImage src={line.image} alt={line.name} art={line.art} color={line.colorHex} className="h-[120px] w-[90px]" sizes="90px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link href={`/product/${line.slug}`} onClick={() => setCartOpen(false)} className="text-[15px] leading-snug font-semibold hover:underline">
                        {line.name}
                      </Link>
                      <button type="button" onClick={() => removeFromCart(line.variantId)} className="-mt-2 -mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-stone hover:text-ink" aria-label={`Remove ${line.name}`}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">
                      {line.color} · {line.size}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QuantityStepper value={line.quantity} max={line.maxStock} onChange={(q) => updateQuantity(line.variantId, q)} small />
                      <span className="font-semibold">{formatPrice(line.price * line.quantity, settings.currency)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-5">
              <div className="flex justify-between text-lg">
                <span className="font-semibold">Subtotal</span>
                <span className="font-bold">{formatPrice(cartSubtotal, settings.currency)}</span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">Delivery is calculated at checkout. Pay cash on delivery.</p>
              <div className="mt-5 grid gap-3">
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary w-full">
                  Checkout
                </Link>
                <Link href="/cart" onClick={() => setCartOpen(false)} className="btn btn-light w-full">
                  View bag
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function FreeShippingMeter({ subtotal, settings }: { subtotal: number; settings: SiteSettings }) {
  const goal = settings.freeShippingOver;
  if (!goal) return null;
  const left = Math.max(goal - subtotal, 0);
  const pct = Math.min((subtotal / goal) * 100, 100);
  return (
    <div className="border-b border-line px-6 py-4">
      <p className="text-sm">
        {left > 0 ? (
          <>
            You are <strong>{formatPrice(left, settings.currency)}</strong> away from free delivery.
          </>
        ) : (
          <strong>Free delivery unlocked.</strong>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-stone" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Progress to free delivery">
        <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
