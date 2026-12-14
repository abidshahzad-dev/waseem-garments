import Link from 'next/link';
import { formatDateTime, formatPrice } from '@/lib/format';
import type { Order } from '@/lib/types';
import { StatusBadge } from './status-badge';

export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p className="px-5 pb-6 text-sm text-ink-soft">No orders yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
          <tr>
            <th className="px-5 py-3">Order</th>
            <th className="px-5 py-3">Customer</th>
            <th className="px-5 py-3">Date</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Payment</th>
            <th className="px-5 py-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-cream/40">
              <td className="px-5 py-3 font-bold">
                <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                  {o.order_number}
                </Link>
              </td>
              <td className="px-5 py-3">
                {o.customer_name}
                <span className="block text-xs text-ink-soft">{o.city}</span>
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-ink-soft">{formatDateTime(o.created_at)}</td>
              <td className="px-5 py-3">
                <StatusBadge status={o.status} />
              </td>
              <td className="px-5 py-3">
                <StatusBadge status={o.payment_status} />
                <span className="ml-1 text-xs text-ink-soft uppercase">{o.payment_method === 'cod' ? 'COD' : 'Bank'}</span>
              </td>
              <td className="px-5 py-3 text-right font-bold">{formatPrice(Number(o.total))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
