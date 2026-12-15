import { AlertTriangle, Mail, Package, ShoppingCart, Wallet } from 'lucide-react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { OrdersTable } from '@/components/admin/orders-table';
import { requireAdmin } from '@/lib/admin';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/lib/types';

const DAYS = 14;
// Pakistan time (UTC+5, no daylight saving), so late-night orders count on the right day on Vercel's UTC servers.
const PK_OFFSET = 5 * 3_600_000;
const pkDay = (iso: string | number | Date) => new Date(new Date(iso).getTime() + PK_OFFSET).toISOString().slice(0, 10);

export default async function AdminOverview() {
  const { supabase } = await requireAdmin();
  const todayPk = new Date(Date.now() + PK_OFFSET);
  // Midnight Pakistan time, DAYS - 1 days ago (as a UTC instant).
  const since = new Date(Date.UTC(todayPk.getUTCFullYear(), todayPk.getUTCMonth(), todayPk.getUTCDate() - (DAYS - 1)) - PK_OFFSET);
  const monthStart = new Date(Date.UTC(todayPk.getUTCFullYear(), todayPk.getUTCMonth(), 1) - PK_OFFSET);

  const [recent, windowOrders, monthOrders, products, lowStock, unread, orderCount] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(8),
    supabase.from('orders').select('total, created_at, status').gte('created_at', since.toISOString()).neq('status', 'cancelled'),
    supabase.from('orders').select('total').gte('created_at', monthStart.toISOString()).neq('status', 'cancelled'),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('product_variants').select('id, size, color, stock, product:products(name, id)').lte('stock', 3).order('stock').limit(8),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  const monthRevenue = (monthOrders.data ?? []).reduce((s, o) => s + Number(o.total), 0);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since.getTime() + i * 86_400_000);
    const key = pkDay(d);
    const list = (windowOrders.data ?? []).filter((o) => pkDay(o.created_at) === key);
    return { label: new Date(d.getTime() + PK_OFFSET).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }), total: list.reduce((s, o) => s + Number(o.total), 0), count: list.length };
  });
  const maxDay = Math.max(...days.map((d) => d.total), 1);

  const stats = [
    { label: 'Revenue this month', value: formatPrice(monthRevenue), Icon: Wallet, tint: 'bg-sun/40', href: '/admin/orders' },
    { label: 'Orders this month', value: String(monthOrders.data?.length ?? 0), Icon: ShoppingCart, tint: 'bg-mint/40', href: '/admin/orders' },
    { label: 'Pending orders', value: String(orderCount.count ?? 0), Icon: AlertTriangle, tint: 'bg-coral/20', href: '/admin/orders?status=pending' },
    { label: 'Products', value: String(products.count ?? 0), Icon: Package, tint: 'bg-sky/40', href: '/admin/products' },
    { label: 'Unread messages', value: String(unread.count ?? 0), Icon: Mail, tint: 'bg-lilac/40', href: '/admin/messages' },
  ];

  return (
    <>
      <AdminPageHeader title="Overview" text="How the shop is doing today." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map(({ label, value, Icon, tint, href }) => (
          <Link key={label} href={href} className="admin-card transition hover:border-ink">
            <span className={`inline-flex rounded-xl p-2 ${tint}`}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-2xl font-bold">{value}</p>
            <p className="text-xs font-semibold text-ink-soft">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="admin-card xl:col-span-2">
          <h2 className="font-display text-lg font-bold">Sales, last {DAYS} days</h2>
          <div className="mt-6 flex h-48 items-end gap-1.5 sm:gap-2" role="img" aria-label="Daily sales chart">
            {days.map((d) => (
              <div key={d.label} className="group relative flex h-full flex-1 flex-col justify-end">
                <div className="w-full rounded-t-md bg-coral/80 transition group-hover:bg-coral" style={{ height: `${Math.max((d.total / maxDay) * 100, d.total ? 4 : 1)}%` }} />
                <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-cream group-hover:block">
                  {formatPrice(d.total)} · {d.count} orders
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-ink-soft">
            <span>{days[0].label}</span>
            <span>{days[days.length - 1].label}</span>
          </div>
        </section>

        <section className="admin-card">
          <h2 className="font-display text-lg font-bold">Low stock</h2>
          {(lowStock.data ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">All sizes are well stocked. 🎉</p>
          ) : (
            <ul className="mt-4 divide-y divide-line text-sm">
              {(lowStock.data ?? []).map((v) => {
                const product = (Array.isArray(v.product) ? v.product[0] : v.product) as { id: string; name: string } | null;
                return (
                  <li key={v.id} className="flex items-center justify-between gap-2 py-2">
                    <Link href={`/admin/products/${product?.id}`} className="min-w-0 truncate hover:underline">
                      {product?.name} <span className="text-ink-soft">· {v.color} · {v.size}</span>
                    </Link>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${v.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                      {v.stock === 0 ? 'Out' : `${v.stock} left`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="admin-card mt-6 overflow-hidden p-0">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-display text-lg font-bold">Latest orders</h2>
          <Link href="/admin/orders" className="text-sm font-bold underline">
            View all
          </Link>
        </div>
        <OrdersTable orders={(recent.data ?? []) as Order[]} />
      </section>
    </>
  );
}
