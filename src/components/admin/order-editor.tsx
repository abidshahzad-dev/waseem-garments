'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteOrder, updateOrder } from '@/app/admin/actions/orders';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { ORDER_STATUSES, PAYMENT_STATUSES } from './status-badge';

export function OrderEditor({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [payment, setPayment] = useState<PaymentStatus>(order.payment_status);
  const [note, setNote] = useState(order.admin_note ?? '');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      if (status === 'cancelled' && order.status !== 'cancelled' && !confirm('Cancel this order? Its items will be put back in stock.')) return;
      const res = await updateOrder({ id: order.id, status, payment_status: payment, admin_note: note });
      setMsg(res.ok ? { ok: true, text: 'Saved ✓' } : { ok: false, text: res.error });
      if (res.ok) router.refresh();
    });

  const remove = () =>
    start(async () => {
      if (!confirm('Delete this order permanently? This cannot be undone. (Cancel it instead to keep a record.)')) return;
      const res = await deleteOrder(order.id);
      if (res.ok) router.push('/admin/orders');
      else setMsg({ ok: false, text: res.error });
    });

  return (
    <section className="admin-card space-y-4">
      <h2 className="font-display text-lg font-bold">Update order</h2>
      <div>
        <label className="admin-label" htmlFor="o-status">
          Order status
        </label>
        <select id="o-status" className="admin-input capitalize" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="admin-label" htmlFor="o-pay">
          Payment
        </label>
        <select id="o-pay" className="admin-input capitalize" value={payment} onChange={(e) => setPayment(e.target.value as PaymentStatus)}>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="admin-label" htmlFor="o-note">
          Private note (courier, tracking no…)
        </label>
        <textarea id="o-note" rows={3} className="admin-input" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      {msg && <p className={`text-sm font-bold ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={save} disabled={pending} className="admin-btn flex-1">
          {pending ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" onClick={remove} disabled={pending} className="admin-btn-danger">
          Delete
        </button>
      </div>
    </section>
  );
}
