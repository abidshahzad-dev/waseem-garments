import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { OrdersTable } from '@/components/admin/orders-table';
import { ORDER_STATUSES } from '@/components/admin/status-badge';
import { requireAdmin } from '@/lib/admin';
import { cn } from '@/lib/format';
import type { Order } from '@/lib/types';

export const metadata: Metadata = { title: 'Orders' };
const PAGE_SIZE = 25;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { supabase } = await requireAdmin();
  const { status, q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  let query = supabase.from('orders').select('*', { count: 'exact' }).order('created_at', { ascending: false });
  if (status && (ORDER_STATUSES as readonly string[]).includes(status)) query = query.eq('status', status);
  if (q) {
    const term = q.replace(/[%,()]/g, ' ').trim();
    query = query.or(`order_number.ilike.%${term}%,customer_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`);
  }
  const { data, count } = await query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const link = (changes: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, q, ...changes };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    return `/admin/orders?${p.toString()}`;
  };

  return (
    <>
      <AdminPageHeader title="Orders" text={`${count ?? 0} orders`} />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {[undefined, ...ORDER_STATUSES].map((s) => (
            <Link
              key={s ?? 'all'}
              href={link({ status: s, page: undefined })}
              className={cn('rounded-full border px-3.5 py-1.5 text-sm font-bold whitespace-nowrap capitalize', status === s ? 'border-ink bg-ink text-cream' : 'border-line bg-white hover:border-ink')}
            >
              {s ?? 'All'}
            </Link>
          ))}
        </div>
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Order #, name, phone, email" className="admin-input w-64" />
          <button className="admin-btn">Search</button>
        </form>
      </div>
      <div className="admin-card overflow-hidden p-0">
        <OrdersTable orders={(data ?? []) as Order[]} />
      </div>
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm font-bold">
          {page > 1 && (
            <Link href={link({ page: String(page - 1) })} className="admin-btn-light">
              Previous
            </Link>
          )}
          <span className="px-3">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={link({ page: String(page + 1) })} className="admin-btn-light">
              Next
            </Link>
          )}
        </div>
      )}
    </>
  );
}
