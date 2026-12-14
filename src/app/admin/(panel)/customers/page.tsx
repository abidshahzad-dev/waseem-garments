import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { requireAdmin } from '@/lib/admin';
import { formatDate, formatPrice } from '@/lib/format';

export const metadata: Metadata = { title: 'Customers' };

interface Customer {
  key: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  orders: number;
  spent: number;
  last: string;
}

/** Customers are built from orders (shoppers check out as guests), grouped by phone number. */
export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { supabase } = await requireAdmin();
  const { q } = await searchParams;
  const { data } = await supabase
    .from('orders')
    .select('customer_name, phone, email, city, total, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5000);

  const map = new Map<string, Customer>();
  for (const o of data ?? []) {
    const key = o.phone.replace(/\D/g, '').slice(-10);
    const c = map.get(key) ?? { key, name: o.customer_name, phone: o.phone, email: o.email, city: o.city, orders: 0, spent: 0, last: o.created_at };
    c.orders += 1;
    if (o.status !== 'cancelled') c.spent += Number(o.total);
    map.set(key, c);
  }
  let customers = [...map.values()].sort((a, b) => b.spent - a.spent);
  if (q) {
    const t = q.toLowerCase();
    customers = customers.filter((c) => [c.name, c.phone, c.email, c.city].join(' ').toLowerCase().includes(t));
  }

  return (
    <>
      <AdminPageHeader title="Customers" text={`${customers.length} customers, best first`} />
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, phone, email, city" className="admin-input w-72" />
        <button className="admin-btn-light">Search</button>
      </form>
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
            <tr>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">City</th>
              <th className="px-5 py-3">Orders</th>
              <th className="px-5 py-3">Spent</th>
              <th className="px-5 py-3">Last order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((c) => (
              <tr key={c.key}>
                <td className="px-5 py-3 font-bold">
                  <Link href={`/admin/orders?q=${encodeURIComponent(c.phone)}`} className="hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="px-5 py-3">
                  {c.phone}
                  <span className="block text-xs text-ink-soft">{c.email}</span>
                </td>
                <td className="px-5 py-3">{c.city}</td>
                <td className="px-5 py-3">{c.orders}</td>
                <td className="px-5 py-3 font-bold">{formatPrice(c.spent)}</td>
                <td className="px-5 py-3 text-ink-soft">{formatDate(c.last)}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-ink-soft">
                  No customers yet — they appear here after their first order.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
