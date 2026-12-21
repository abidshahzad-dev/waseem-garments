import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { LinkBuilder, LiveVisitors, RankedCard, type Row } from '@/components/admin/analytics-widgets';
import { cn, formatPrice } from '@/lib/format';
import { SITE_URL } from '@/lib/seo';

/** Dashboard -> Analytics body: cards, chart, funnel and ranked lists for one period (see app/admin/(panel)/analytics). */
// Pakistan time (UTC+5, no daylight saving).
export const PK = 5 * 3_600_000;

export type Ranked = { key: string; count: number; visitors?: number; name?: string; add_to_cart?: number; avg_results?: number; no_results?: number; source?: string; medium?: string; purchases?: number; page?: string };
export interface Totals {
  visitors: number;
  sessions: number;
  pageviews: number;
  product_views: number;
  searches: number;
  clicks?: number;
  add_to_cart: number;
  checkouts?: number;
  purchases: number;
  revenue: number;
}
export interface Summary {
  totals: Totals;
  previous: Totals;
  daily: { day: string; visitors: number; pageviews: number; purchases: number }[];
  pages: Ranked[];
  landing_pages: Ranked[];
  products: Ranked[];
  searches: Ranked[];
  channels: Ranked[];
  referrers: Ranked[];
  campaigns: Ranked[];
  clicks: Ranked[];
  devices: Ranked[];
  countries: Ranked[];
}

const CHANNELS: Record<string, { label: string; sub: string }> = {
  direct: { label: 'Direct', sub: 'Typed the address, a bookmark, or an app that hides the link' },
  search: { label: 'Search engines', sub: 'Google, Bing and others' },
  social: { label: 'Social media', sub: 'Facebook, Instagram, TikTok, WhatsApp' },
  campaign: { label: 'Campaign links', sub: 'Links made with the link builder or ?ref=' },
  paid: { label: 'Paid ads', sub: 'Links tagged as cpc / paid' },
  referral: { label: 'Other websites', sub: 'Links on other sites' },
  email: { label: 'Email', sub: 'Newsletters and email links' },
};

const COUNTRIES = typeof Intl !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;

function change(now: number, before: number) {
  if (!before) return now ? null : 0;
  return Math.round(((now - before) / before) * 100);
}

export function AnalyticsView({ s, days: rangeDays, from, header, live = true }: { s: Summary; days: number; from: Date; header: React.ReactNode; live?: boolean }) {
  const range = { days: rangeDays };
  const t = s.totals;
  const p = s.previous;
  const conversion = t.sessions ? (t.purchases / t.sessions) * 100 : 0;
  const kpis = [
    { label: 'Visitors', value: t.visitors, before: p.visitors },
    { label: 'Visits', value: t.sessions, before: p.sessions, hint: 'A visit ends after 30 minutes without activity' },
    { label: 'Page views', value: t.pageviews, before: p.pageviews },
    { label: 'Product views', value: t.product_views, before: p.product_views },
    { label: 'Searches', value: t.searches, before: p.searches },
    { label: 'Added to cart', value: t.add_to_cart, before: p.add_to_cart },
    { label: 'Orders', value: t.purchases, before: p.purchases },
    { label: 'Sales', value: Number(t.revenue), before: Number(p.revenue), money: true },
  ];

  // One bar per day, including days without visits.
  const byDay = new Map(s.daily.map((d) => [d.day, d]));
  const days = Array.from({ length: range.days }, (_, i) => {
    const key = new Date(from.getTime() + PK + i * 86_400_000).toISOString().slice(0, 10);
    return { key, visitors: byDay.get(key)?.visitors ?? 0, pageviews: byDay.get(key)?.pageviews ?? 0, purchases: byDay.get(key)?.purchases ?? 0 };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.pageviews));
  const fmtDay = (key: string) => new Date(`${key}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  const rows = (list: Ranked[], make: (r: Ranked) => Partial<Row> = () => ({})): Row[] => list.map((r) => ({ key: r.key, count: Number(r.count), ...make(r) }));
  const funnel = [
    { label: 'Visits', value: t.sessions },
    { label: 'Viewed a product', value: t.product_views },
    { label: 'Added to cart', value: t.add_to_cart },
    { label: 'Started checkout', value: t.checkouts ?? 0 },
    { label: 'Placed an order', value: t.purchases },
  ];

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const c = change(k.value, k.before);
          return (
            <div key={k.label} className="admin-card" title={k.hint}>
              <p className="text-sm font-bold text-ink-soft">{k.label}</p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums">{k.money ? formatPrice(k.value) : k.value.toLocaleString('en-PK')}</p>
              <p className={cn('mt-1 flex items-center gap-1 text-xs font-bold', c === null || c > 0 ? 'text-emerald-700' : c < 0 ? 'text-red-700' : 'text-ink-soft')}>
                {c === null ? 'New' : c > 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : c < 0 ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
                {c === null ? '' : `${c > 0 ? '+' : ''}${c}%`}
                <span className="font-normal text-ink-soft">vs previous {range.days === 1 ? 'day' : `${range.days} days`}</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_300px]">
        <section className="admin-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Visits per day</h2>
            <p className="text-xs text-ink-soft">
              <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-brand" /> page views · <span className="mx-1 inline-block h-2 w-3 rounded-sm border border-brand bg-brand/30" /> visitors (inner bar)
            </p>
          </div>
          <div className="mt-5 flex h-48 items-end gap-[2px]">
            {days.map((d) => (
              <div key={d.key} className="group relative flex h-full flex-1 items-end" title={`${fmtDay(d.key)}: ${d.visitors} visitors, ${d.pageviews} page views, ${d.purchases} orders`}>
                <div className="w-full rounded-t bg-brand" style={{ height: `${(d.pageviews / maxDay) * 100}%` }} />
                <div className="absolute bottom-0 left-1/4 w-1/2 rounded-t bg-white/55" style={{ height: `${(d.visitors / maxDay) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-ink-soft">
            <span>{fmtDay(days[0].key)}</span>
            <span>{fmtDay(days[days.length - 1].key)}</span>
          </div>
        </section>
        {live && <LiveVisitors />}
      </div>

      <section className="admin-card mt-6">
        <h2 className="font-display text-lg font-bold">From visit to order</h2>
        <p className="mt-0.5 text-xs text-ink-soft">{conversion.toFixed(1)}% of visits ended in an order.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {funnel.map((f, i) => (
            <div key={f.label} className="rounded-xl bg-cream/70 p-3">
              <p className="text-xs font-bold text-ink-soft">
                {i + 1}. {f.label}
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">{f.value.toLocaleString('en-PK')}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-brand" style={{ width: `${funnel[0].value ? Math.min(100, (f.value / funnel[0].value) * 100) : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <RankedCard
          title="Most viewed pages"
          tabs={[
            { label: 'All pages', rows: rows(s.pages, (r) => ({ href: r.key, sub: `${r.visitors ?? 0} visitors` })) },
            { label: 'Landing pages', rows: rows(s.landing_pages, (r) => ({ href: r.key, sub: 'First page of a visit' })) },
          ]}
        />
        <RankedCard
          title="Most viewed products"
          hint="Views of product pages, and how often each was added to the cart."
          tabs={[
            {
              label: 'Products',
              rows: rows(s.products, (r) => ({
                label: r.name ?? r.key,
                href: `/product/${r.key}`,
                sub: `${r.visitors ?? 0} visitors`,
                extra: `${r.add_to_cart ?? 0} to cart`,
              })),
            },
          ]}
        />
        <RankedCard
          title="Where visitors come from"
          tabs={[
            { label: 'Sources', rows: rows(s.channels, (r) => ({ label: CHANNELS[r.key]?.label ?? r.key, sub: CHANNELS[r.key]?.sub, extra: `${r.visitors ?? 0} people` })) },
            { label: 'Websites & apps', rows: rows(s.referrers), empty: 'No visits from other websites yet.' },
            {
              label: 'Campaign links',
              rows: rows(s.campaigns, (r) => ({ sub: [r.source, r.medium].filter(Boolean).join(' / ') || 'ref link', extra: `${r.purchases ?? 0} orders` })),
              empty: 'No campaign links used yet. Make one with the link builder below.',
            },
          ]}
        />
        <RankedCard
          title="What people search for"
          hint="Searches with no results show what customers want but cannot find."
          tabs={[
            { label: 'Top searches', rows: rows(s.searches, (r) => ({ href: `/shop?q=${encodeURIComponent(r.key)}`, sub: `${r.avg_results ?? 0} results on average` })), empty: 'No searches yet.' },
            {
              label: 'No results',
              rows: rows(
                s.searches.filter((r) => Number(r.no_results) > 0),
                (r) => ({ count: Number(r.no_results), href: `/shop?q=${encodeURIComponent(r.key)}` }),
              ).map((r) => ({ ...r, count: Number(s.searches.find((x) => x.key === r.key)?.no_results ?? r.count) })),
              empty: 'Every search found something.',
            },
          ]}
        />
        <RankedCard
          title="Most clicked buttons & links"
          hint="Arrow shows where a link goes."
          tabs={[{ label: 'Clicks', rows: rows(s.clicks, (r) => ({ sub: r.page ? `mostly on ${r.page}` : undefined, extra: `${r.visitors ?? 0} people` })), empty: 'No clicks yet.' }]}
        />
        <RankedCard
          title="Devices & countries"
          tabs={[
            { label: 'Devices', rows: rows(s.devices, (r) => ({ label: r.key[0].toUpperCase() + r.key.slice(1) })) },
            { label: 'Countries', rows: rows(s.countries, (r) => ({ label: r.key === 'unknown' ? 'Unknown (local testing)' : (COUNTRIES?.of(r.key) ?? r.key) })) },
          ]}
        />
      </div>

      <div className="mt-6">
        <LinkBuilder siteUrl={SITE_URL} />
      </div>

      <p className="mt-6 text-xs text-ink-soft">
        Counted without cookies banners or Google: each browser gets a random id, no names, emails or IP addresses are stored. Bots and this dashboard&apos;s own browsers are not counted.
      </p>
    </>
  );
}
