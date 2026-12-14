'use client';

import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import { cn, formatDate, formatPrice } from '@/lib/format';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const;
const LABELS: Record<string, string> = {
  pending: 'Order placed',
  confirmed: 'Confirmed',
  processing: 'Being packed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

interface Tracked {
  order_number: string;
  status: string;
  payment_status: string;
  total: number;
  city: string;
  created_at: string;
  items: { product_name: string; size: string; color: string; quantity: number }[];
}

export function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Tracked | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setOrder(null);
    const res = await fetch('/api/orders/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber, phone }),
    }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) setOrder(body.data);
    else setError(body.error ?? 'Something went wrong. Please try again.');
    setBusy(false);
  };

  const current = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;

  return (
    <>
      <form onSubmit={submit} className="card grid gap-5 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-8">
        <div>
          <label className="label" htmlFor="t-order">
            Order number
          </label>
          <input id="t-order" required className="input" placeholder="WG-1001" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="t-phone">
            Phone
          </label>
          <input id="t-phone" required type="tel" className="input" placeholder="03XX XXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button disabled={busy} className="btn btn-primary">
          <Search className="h-5 w-5" /> {busy ? 'Finding…' : 'Track'}
        </button>
      </form>

      {error && (
        <p className="mt-6 bg-accent/10 p-4 text-center font-semibold text-accent" role="alert">
          {error}
        </p>
      )}

      {order && (
        <div className="card mt-8 animate-pop-in p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink-soft">Order</p>
              <p className="font-display text-2xl font-bold">{order.order_number}</p>
            </div>
            <span className={cn('tag', order.status === 'cancelled' ? 'bg-accent text-white' : 'bg-mint')}>{LABELS[order.status]}</span>
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            Placed {formatDate(order.created_at)} · delivering to {order.city} · total {formatPrice(Number(order.total))}
          </p>

          {order.status !== 'cancelled' && (
            <ol className="mt-8 grid grid-cols-5 gap-1">
              {STEPS.map((step, i) => (
                <li key={step} className="flex flex-col items-center text-center">
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border border-line font-bold',
                      i <= current ? 'bg-sun' : 'bg-paper text-ink/30',
                    )}
                  >
                    {i < current ? <Check className="h-5 w-5" /> : i + 1}
                  </span>
                  <span className={cn('mt-2 text-xs font-semibold sm:text-sm', i > current && 'text-ink-soft/60')}>{LABELS[step]}</span>
                </li>
              ))}
            </ol>
          )}

          <ul className="border-t border-line mt-8 space-y-1 pt-4 text-sm">
            {order.items.map((it, i) => (
              <li key={i}>
                {it.quantity} × {it.product_name} <span className="text-ink-soft">({it.color}, {it.size})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
