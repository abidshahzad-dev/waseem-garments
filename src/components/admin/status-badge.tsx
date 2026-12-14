import { cn } from '@/lib/format';

const STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  processing: 'bg-violet-100 text-violet-800',
  shipped: 'bg-blue-100 text-blue-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  unpaid: 'bg-orange-100 text-orange-800',
  paid: 'bg-emerald-100 text-emerald-800',
  refunded: 'bg-gray-200 text-gray-700',
  published: 'bg-emerald-100 text-emerald-800',
  draft: 'bg-gray-200 text-gray-700',
  active: 'bg-emerald-100 text-emerald-800',
  hidden: 'bg-gray-200 text-gray-700',
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize', STYLES[status] ?? 'bg-gray-100')}>{status.replace('_', ' ')}</span>;
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'] as const;
