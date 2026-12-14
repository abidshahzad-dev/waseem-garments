import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderEditor } from '@/components/admin/order-editor';
import { OrderInvoice } from '@/components/admin/order-invoice';
import { PrintButton } from '@/components/admin/print-button';
import { StatusBadge } from '@/components/admin/status-badge';
import { requireAdmin } from '@/lib/admin';
import { getSettings } from '@/lib/catalog';
import { formatDateTime, formatPrice } from '@/lib/format';
import type { Order, OrderItem } from '@/lib/types';

// The title becomes the suggested PDF file name when the invoice is saved.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data } = await supabase.from('orders').select('order_number').eq('id', id).maybeSingle();
  return { title: { absolute: data ? `Invoice ${data.order_number} - Waseem Garments` : 'Order | WG Admin' } };
}

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const [{ data }, settings] = await Promise.all([supabase.from('orders').select('*, items:order_items(*)').eq('id', id).maybeSingle(), getSettings()]);
  if (!data) notFound();
  const order = data as Order & { items: OrderItem[] };
  const wa = order.phone.replace(/\D/g, '').replace(/^0/, '92');

  return (
    <>
      <OrderInvoice order={order} settings={settings} />
      <div className="print:hidden">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All orders
        </Link>
        <PrintButton />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">Order {order.order_number}</h1>
        <StatusBadge status={order.status} />
        <StatusBadge status={order.payment_status} />
      </div>
      <p className="mt-1 text-sm text-ink-soft">Placed {formatDateTime(order.created_at)} · {order.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer'}</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="admin-card overflow-hidden p-0">
            <h2 className="p-5 font-display text-lg font-bold">Items</h2>
            <table className="w-full text-left text-sm">
              <thead className="border-y border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Variant</th>
                  <th className="px-5 py-3 text-right">Price</th>
                  <th className="px-5 py-3 text-right">Qty</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td className="px-5 py-3 font-semibold">
                      {i.product_id ? (
                        <Link href={`/admin/products/${i.product_id}`} className="hover:underline">
                          {i.product_name}
                        </Link>
                      ) : (
                        i.product_name
                      )}
                    </td>
                    <td className="px-5 py-3 text-ink-soft">
                      {i.color} · {i.size}
                    </td>
                    <td className="px-5 py-3 text-right">{formatPrice(Number(i.unit_price))}</td>
                    <td className="px-5 py-3 text-right">{i.quantity}</td>
                    <td className="px-5 py-3 text-right font-bold">{formatPrice(Number(i.line_total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="ml-auto max-w-xs space-y-1 p-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd>{formatPrice(Number(order.subtotal))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd>{Number(order.shipping_fee) ? formatPrice(Number(order.shipping_fee)) : 'Free'}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd>{formatPrice(Number(order.total))}</dd>
              </div>
            </dl>
          </section>

          {order.notes && (
            <section className="admin-card">
              <h2 className="font-display text-lg font-bold">Customer note</h2>
              <p className="mt-2 text-sm whitespace-pre-line">{order.notes}</p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="admin-card">
            <h2 className="font-display text-lg font-bold">Customer</h2>
            <p className="mt-3 font-semibold">{order.customer_name}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex gap-2">
                <Phone className="h-4 w-4 shrink-0 text-ink-soft" />
                <a href={`tel:${order.phone}`} className="hover:underline">
                  {order.phone}
                </a>
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="ml-auto text-xs font-bold text-emerald-700 underline print:hidden">
                  WhatsApp
                </a>
              </li>
              <li className="flex gap-2">
                <Mail className="h-4 w-4 shrink-0 text-ink-soft" />
                <a href={`mailto:${order.email}`} className="break-all hover:underline">
                  {order.email}
                </a>
              </li>
              <li className="flex gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-ink-soft" />
                <span>
                  {order.address}, {order.city} {order.postal_code}
                </span>
              </li>
            </ul>
          </section>
          <div className="print:hidden">
            <OrderEditor order={order} />
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
