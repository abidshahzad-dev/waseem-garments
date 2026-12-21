'use client';

import { track } from '@/lib/analytics-client';
import { Banknote, Landmark, Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProductImage } from '@/components/product/product-image';
import { cn, formatPrice } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';
import { checkoutCustomerSchema, fieldErrors, type CheckoutCustomer } from '@/lib/validation';
import { shippingFor } from './cart-view';
import { useStore } from './store-provider';

const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Abbottabad'];

const EMPTY: CheckoutCustomer = { name: '', email: '', phone: '', address: '', city: '', postalCode: '', notes: '', paymentMethod: 'cod' };

export function CheckoutForm({ settings }: { settings: SiteSettings }) {
  const { cart, ready, cartSubtotal, clearCart } = useStore();
  const router = useRouter();
  const [form, setForm] = useState<CheckoutCustomer>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const shipping = shippingFor(cartSubtotal, settings);

  const set = <K extends keyof CheckoutCustomer>(key: K, value: CheckoutCustomer[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  if (!ready) return <p className="py-20 text-center text-ink-soft">Loading…</p>;
  if (cart.length === 0) {
    return (
      <div className="card mt-10 flex flex-col items-center gap-4 p-12 text-center">
        <p className="font-display text-2xl font-semibold">Your bag is empty</p>
        <Link href="/shop" className="btn btn-primary">
          Go shopping
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const parsed = checkoutCustomerSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(true);
    track('checkout', { value: cartSubtotal });
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: parsed.data,
          items: cart.map((l) => ({ variant_id: l.variantId, quantity: l.quantity })),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(body.error ?? 'We could not place your order. Please try again.');
        setBusy(false);
        return;
      }
      sessionStorage.setItem(
        'wg-last-order',
        JSON.stringify({ ...body.data, name: parsed.data.name, paymentMethod: parsed.data.paymentMethod, items: cart }),
      );
      track('purchase', { value: Number(body.data.total) || cartSubtotal, label: String(body.data.order_number ?? '') });
      clearCart();
      router.push(`/order-success?order=${encodeURIComponent(body.data.order_number)}`);
    } catch {
      setServerError('Network problem — please check your connection and try again.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        <fieldset className="card p-6 sm:p-8">
          <legend className="sr-only">Contact details</legend>
          <h2 className="mb-5 font-display text-2xl">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-sun text-base">1</span>
            Contact
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" error={errors.name} className="sm:col-span-2">
              <input className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Email" error={errors.email}>
              <input className="input" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} />
            </Field>
            <Field label="Phone / WhatsApp" error={errors.phone}>
              <input className="input" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="card p-6 sm:p-8">
          <legend className="sr-only">Delivery address</legend>
          <h2 className="mb-5 font-display text-2xl">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-mint text-base">2</span>
            Delivery
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full address" error={errors.address} className="sm:col-span-2">
              <textarea rows={2} className="input" autoComplete="street-address" placeholder="House, street, area" value={form.address} onChange={(e) => set('address', e.target.value)} aria-invalid={!!errors.address} />
            </Field>
            <Field label="City" error={errors.city}>
              <input className="input" list="wg-cities" autoComplete="address-level2" value={form.city} onChange={(e) => set('city', e.target.value)} aria-invalid={!!errors.city} />
              <datalist id="wg-cities">
                {CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Postal code (optional)" error={errors.postalCode}>
              <input className="input" autoComplete="postal-code" value={form.postalCode} onChange={(e) => set('postalCode', e.target.value)} />
            </Field>
            <Field label="Order notes (optional)" className="sm:col-span-2">
              <textarea rows={2} className="input" placeholder="Gift wrap, delivery time, landmarks…" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="card p-6 sm:p-8">
          <legend className="sr-only">Payment</legend>
          <h2 className="mb-5 font-display text-2xl">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-blush text-base">3</span>
            Payment
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ['cod', 'Cash on delivery', 'Pay the rider when your parcel arrives.', Banknote],
                ['bank_transfer', 'Bank transfer', 'Transfer now and send us the receipt.', Landmark],
              ] as const
            ).map(([value, title, text, Icon]) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer gap-3 border-2 p-4 transition',
                  form.paymentMethod === value ? 'border-ink bg-sun/30' : 'border-ink/15 hover:border-ink',
                )}
              >
                <input type="radio" name="payment" value={value} checked={form.paymentMethod === value} onChange={() => set('paymentMethod', value)} className="mt-1 accent-[#2340e0]" />
                <span>
                  <span className="flex items-center gap-2 font-display font-semibold">
                    <Icon className="h-5 w-5" /> {title}
                  </span>
                  <span className="text-sm text-ink-soft">{text}</span>
                </span>
              </label>
            ))}
          </div>
          {form.paymentMethod === 'bank_transfer' && (
            <pre className="mt-4 bg-cream p-4 font-sans text-sm whitespace-pre-wrap text-ink-soft">{settings.bankDetails}</pre>
          )}
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="font-display text-2xl">Your order</h2>
          <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
            {cart.map((line) => (
              <li key={line.variantId} className="flex items-center gap-3">
                <div className="relative">
                  <ProductImage src={line.image} alt={line.name} art={line.art} color={line.colorHex} sizes="64px" className="h-16 w-14 border border-line" />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-sun text-xs font-bold">{line.quantity}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{line.name}</p>
                  <p className="text-sm text-ink-soft">
                    {line.color} · {line.size}
                  </p>
                </div>
                <span className="font-semibold">{formatPrice(line.price * line.quantity, settings.currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="border-t border-line mt-5 space-y-2 pt-4">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(cartSubtotal, settings.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="font-semibold">{shipping === 0 ? 'Free' : formatPrice(shipping, settings.currency)}</dd>
            </div>
            <div className="flex justify-between pt-2 font-display text-xl">
              <dt>Total</dt>
              <dd className="font-bold">{formatPrice(cartSubtotal + shipping, settings.currency)}</dd>
            </div>
          </dl>
          {serverError && <p className="mt-4 bg-accent/10 p-3 text-sm font-semibold text-accent" role="alert">{serverError}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full text-lg">
            <Lock className="h-5 w-5" /> {busy ? 'Placing order…' : 'Place order'}
          </button>
          <p className="mt-3 text-center text-xs text-ink-soft">
            By placing your order you agree to our{' '}
            <Link href="/terms" className="underline">
              terms
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  );
}

function Field({ label, error, className, children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label className="label">
        {label}
        <div className="mt-1.5 font-sans font-normal">{children}</div>
      </label>
      {error && <p className="mt-1 text-sm font-semibold text-accent">{error}</p>}
    </div>
  );
}
