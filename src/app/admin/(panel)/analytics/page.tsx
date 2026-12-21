import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { AnalyticsView, PK, type Summary } from '@/components/admin/analytics-view';
import { requireAdmin } from '@/lib/admin';
import { cn } from '@/lib/format';

/**
 * Dashboard -> Analytics: our own analytics (no Google Analytics needed).
 * Data comes from analytics_events (written by /api/track) through analytics_summary() in schema.sql.
 */

export const metadata: Metadata = { title: 'Analytics' };

const RANGES = [
  { id: 'today', label: 'Today', days: 1 },
  { id: '7d', label: '7 days', days: 7 },
  { id: '30d', label: '30 days', days: 30 },
  { id: '90d', label: '90 days', days: 90 },
  { id: '12m', label: '12 months', days: 365 },
] as const;

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { supabase } = await requireAdmin();
  const { range: rangeParam } = await searchParams;
  const range = RANGES.find((r) => r.id === rangeParam) ?? RANGES[1];

  const nowPk = new Date(Date.now() + PK);
  const from = new Date(Date.UTC(nowPk.getUTCFullYear(), nowPk.getUTCMonth(), nowPk.getUTCDate() - (range.days - 1)) - PK);
  const to = new Date(Date.now() + 60_000);

  const { data, error } = await supabase.rpc('analytics_summary', { p_from: from.toISOString(), p_to: to.toISOString(), p_limit: 50 });
  const s = data as Summary | null;

  const header = (
    <AdminPageHeader
      title="Analytics"
      text="Your own visitor statistics: what people look at, search for and click, and where they come from."
      action={
        <div className="flex flex-wrap gap-1 rounded-full border border-line bg-white p-1">
          {RANGES.map((r) => (
            <Link
              key={r.id}
              href={`/admin/analytics?range=${r.id}`}
              className={cn('rounded-full px-3 py-1.5 text-xs font-bold transition', r.id === range.id ? 'bg-brand text-white' : 'text-ink-soft hover:text-ink')}
            >
              {r.label}
            </Link>
          ))}
        </div>
      }
    />
  );

  if (error || !s) {
    return (
      <>
        {header}
        <div className="admin-card text-sm text-ink-soft">
          {error?.message.includes('Demo') || !data
            ? 'Analytics needs the live database. Connect Supabase and run npm run db:setup, then visits start showing here.'
            : `Could not load analytics: ${error?.message}`}
        </div>
      </>
    );
  }

  return <AnalyticsView s={s} days={range.days} from={from} header={header} />;
}
