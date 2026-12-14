// Plain <img> (not next/image) so the logo is already loaded when the print dialog opens.
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { formatDate, formatPrice } from '@/lib/format';
import type { Order, OrderItem, SiteSettings } from '@/lib/types';

/**
 * Printable invoice for one order (shown only when printing or saving as PDF from the order page).
 * Uses the shop details from Dashboard -> Site settings.
 */
export function OrderInvoice({ order, settings }: { order: Order & { items: OrderItem[] }; settings: SiteSettings }) {
  const money = (n: number) => formatPrice(n, settings.currency);
  const site = SITE_URL.replace(/^https?:\/\//, '');
  const paid = order.payment_status === 'paid';

  return (
    <article className="invoice mx-auto hidden max-w-[190mm] text-[12px] leading-relaxed text-ink print:block">
      <header className="flex items-start justify-between gap-8 border-b-2 border-brand pb-5">
        <div>
          <img src="/brand/logo.png" alt={SITE_NAME} width={1200} height={844} className="h-24 w-auto" />
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-bold tracking-wide text-brand uppercase">Invoice</p>
          <dl className="mt-2 space-y-0.5">
            <div>
              <dt className="inline text-ink-soft">Invoice no: </dt>
              <dd className="inline font-bold">{order.order_number}</dd>
            </div>
            <div>
              <dt className="inline text-ink-soft">Date: </dt>
              <dd className="inline">{formatDate(order.created_at)}</dd>
            </div>
            <div>
              <dt className="inline text-ink-soft">Payment: </dt>
              <dd className="inline">
                {order.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer'} · <b className={paid ? 'text-emerald-700' : 'text-brand'}>{paid ? 'Paid' : 'Unpaid'}</b>
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-8">
        <div>
          <h2 className="text-[10px] font-bold tracking-[0.18em] text-ink-soft uppercase">From</h2>
          <p className="mt-1.5 font-bold">{SITE_NAME}</p>
          <p className="whitespace-pre-line">{settings.address}</p>
          <p>{settings.phone}</p>
          <p>{settings.email}</p>
        </div>
        <div>
          <h2 className="text-[10px] font-bold tracking-[0.18em] text-ink-soft uppercase">Bill & deliver to</h2>
          <p className="mt-1.5 font-bold">{order.customer_name}</p>
          <p>
            {order.address}, {order.city} {order.postal_code}
          </p>
          <p>{order.phone}</p>
          <p className="break-all">{order.email}</p>
        </div>
      </section>

      <table className="mt-7 w-full border-collapse text-left">
        <thead>
          <tr className="bg-brand text-white">
            <th className="px-3 py-2 font-bold">#</th>
            <th className="px-3 py-2 font-bold">Item</th>
            <th className="px-3 py-2 font-bold">Colour / size</th>
            <th className="px-3 py-2 text-right font-bold">Price</th>
            <th className="px-3 py-2 text-right font-bold">Qty</th>
            <th className="px-3 py-2 text-right font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, n) => (
            <tr key={i.id} className="border-b border-line">
              <td className="px-3 py-2 text-ink-soft">{n + 1}</td>
              <td className="px-3 py-2 font-semibold">{i.product_name}</td>
              <td className="px-3 py-2">
                {i.color} · {i.size}
              </td>
              <td className="px-3 py-2 text-right">{money(Number(i.unit_price))}</td>
              <td className="px-3 py-2 text-right">{i.quantity}</td>
              <td className="px-3 py-2 text-right font-semibold">{money(Number(i.line_total))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex justify-between gap-8">
        <div className="max-w-[95mm] text-[11px] text-ink-soft">
          {order.notes && (
            <p>
              <b className="text-ink">Customer note:</b> {order.notes}
            </p>
          )}
          {order.payment_method === 'bank_transfer' && !paid && settings.bankDetails && (
            <div className="mt-2">
              <b className="text-ink">Bank details</b>
              <p className="whitespace-pre-line">{settings.bankDetails}</p>
            </div>
          )}
        </div>
        <dl className="w-[70mm] shrink-0 space-y-1">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd>{money(Number(order.subtotal))}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Delivery</dt>
            <dd>{Number(order.shipping_fee) ? money(Number(order.shipping_fee)) : 'Free'}</dd>
          </div>
          <div className="flex justify-between border-t-2 border-brand pt-1.5 text-[14px] font-bold">
            <dt>{paid ? 'Total paid' : 'Total due'}</dt>
            <dd className="text-brand">{money(Number(order.total))}</dd>
          </div>
        </dl>
      </div>

      <footer className="mt-12 border-t border-line pt-4 text-center text-[11px] text-ink-soft">
        <p className="font-display text-[13px] font-bold text-brand">Thank you for shopping with {SITE_NAME}!</p>
        <p className="mt-1">
          Questions about your order? WhatsApp {settings.whatsapp || settings.phone} · {settings.email} · {site}
        </p>
        <p className="mt-1">Unworn items with tags can be exchanged within 7 days of delivery.</p>
      </footer>
    </article>
  );
}
