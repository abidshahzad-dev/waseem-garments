'use client';

import { Check, Copy, Link2, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getLiveVisitors, type LiveData } from '@/app/admin/actions/analytics';
import { cn } from '@/lib/format';

export interface Row {
  key: string;
  label?: string;
  href?: string;
  count: number;
  /** Small grey text under the label. */
  sub?: string;
  /** Extra number shown on the right (e.g. "12 to cart"). */
  extra?: string;
}

export interface Tab {
  label: string;
  rows: Row[];
  empty?: string;
  unit?: string;
}

/** A card with tabs and a ranked list: bars sized by count, first 8 rows, then "Show more". */
export function RankedCard({ title, tabs, hint }: { title: string; tabs: Tab[]; hint?: string }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(8);
  const tab = tabs[active];
  const max = Math.max(1, ...tab.rows.map((r) => r.count));
  const total = tab.rows.reduce((s, r) => s + r.count, 0);

  return (
    <section className="admin-card flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>}
        </div>
        {tabs.length > 1 && (
          <div className="flex flex-wrap gap-1 rounded-full bg-cream p-1" role="tablist">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => {
                  setActive(i);
                  setShown(8);
                }}
                className={cn('rounded-full px-3 py-1 text-xs font-bold transition', i === active ? 'bg-white text-brand shadow-sm' : 'text-ink-soft hover:text-ink')}
              >
                {t.label} <span className="font-normal opacity-70">{t.rows.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {tab.rows.length === 0 ? (
        <p className="mt-6 rounded-xl bg-cream/60 p-4 text-center text-sm text-ink-soft">{tab.empty ?? 'No data for this period yet.'}</p>
      ) : (
        <ol className="mt-4 space-y-1.5">
          {tab.rows.slice(0, shown).map((r, i) => (
            <li key={`${r.key}-${i}`} className="relative overflow-hidden rounded-lg">
              <div className="absolute inset-y-0 left-0 rounded-lg bg-brand/10" style={{ width: `${(r.count / max) * 100}%` }} aria-hidden="true" />
              <div className="relative flex items-center gap-3 px-3 py-2 text-sm">
                <span className="w-5 shrink-0 text-xs text-ink-soft">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  {r.href ? (
                    <a href={r.href} target="_blank" rel="noreferrer" className="block truncate font-semibold hover:underline" title={r.label ?? r.key}>
                      {r.label ?? r.key}
                    </a>
                  ) : (
                    <span className="block truncate font-semibold" title={r.label ?? r.key}>
                      {r.label ?? r.key}
                    </span>
                  )}
                  {r.sub && <span className="block truncate text-xs text-ink-soft">{r.sub}</span>}
                </div>
                {r.extra && <span className="shrink-0 text-xs text-ink-soft">{r.extra}</span>}
                <span className="w-16 shrink-0 text-right font-bold tabular-nums">
                  {r.count.toLocaleString('en-PK')}
                  <span className="ml-1 text-[11px] font-normal text-ink-soft">{total ? `${Math.round((r.count / total) * 100)}%` : ''}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}

      {tab.rows.length > 8 && (
        <div className="mt-3 flex gap-3 text-xs font-bold">
          {shown < tab.rows.length && (
            <button type="button" onClick={() => setShown((n) => n + 10)} className="text-brand hover:underline">
              + Show {Math.min(10, tab.rows.length - shown)} more
            </button>
          )}
          {shown > 8 && (
            <button type="button" onClick={() => setShown(8)} className="text-ink-soft hover:underline">
              Show less
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** Visitors on the shop right now (last 5 minutes), refreshed every 30 seconds. */
export function LiveVisitors() {
  const [live, setLive] = useState<LiveData | null>(null);

  useEffect(() => {
    let stop = false;
    const load = async () => {
      const res = await getLiveVisitors();
      if (!stop && res.ok) setLive(res.data);
    };
    load();
    const id = window.setInterval(load, 30_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <section className="admin-card">
      <div className="flex items-center gap-2 text-sm font-bold text-ink-soft">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
        </span>
        <Radio className="h-4 w-4" /> On the shop now
      </div>
      <p className="mt-2 font-display text-4xl font-bold tabular-nums">{live ? live.visitors : '–'}</p>
      <p className="text-xs text-ink-soft">visitors in the last 5 minutes · updates every 30 s</p>
      {live && live.pages.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {live.pages.map((p) => (
            <li key={p.key} className="flex justify-between gap-2">
              <span className="truncate">{p.key}</span>
              <span className="font-bold">{p.count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const SOURCES = [
  { label: 'WhatsApp', source: 'whatsapp', medium: 'social' },
  { label: 'Facebook', source: 'facebook', medium: 'social' },
  { label: 'Instagram', source: 'instagram', medium: 'social' },
  { label: 'TikTok', source: 'tiktok', medium: 'social' },
  { label: 'Email', source: 'newsletter', medium: 'email' },
  { label: 'Paid ads', source: 'facebook', medium: 'cpc' },
  { label: 'Flyer / QR', source: 'flyer', medium: 'qr' },
];

/** Builds trackable links (utm_source / utm_medium / utm_campaign) for sharing on WhatsApp, Instagram, ads … */
export function LinkBuilder({ siteUrl }: { siteUrl: string }) {
  const [page, setPage] = useState('/');
  const [source, setSource] = useState('whatsapp');
  const [medium, setMedium] = useState('social');
  const [campaign, setCampaign] = useState('eid-sale');
  const [copied, setCopied] = useState(false);

  const clean = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const path = page.startsWith('/') ? page : `/${page}`;
  const params = new URLSearchParams();
  if (clean(source)) params.set('utm_source', clean(source));
  if (clean(medium)) params.set('utm_medium', clean(medium));
  if (clean(campaign)) params.set('utm_campaign', clean(campaign));
  const url = `${siteUrl}${path}${path.includes('?') ? '&' : '?'}${params.toString()}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="admin-card">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <Link2 className="h-5 w-5" /> Campaign link builder
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        Share this link instead of the plain address. Every visit, cart and order from it shows under <b>Campaign links</b>, so you know which post, group or ad works.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {SOURCES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setSource(s.source);
              setMedium(s.medium);
            }}
            className={cn('rounded-full border px-3 py-1 text-xs font-bold', source === s.source && medium === s.medium ? 'border-brand bg-brand text-white' : 'border-line hover:border-ink')}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <div>
          <label className="admin-label">Page</label>
          <input className="admin-input" value={page} onChange={(e) => setPage(e.target.value)} placeholder="/collections/festive" />
        </div>
        <div>
          <label className="admin-label">Source</label>
          <input className="admin-input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="whatsapp" />
        </div>
        <div>
          <label className="admin-label">Medium</label>
          <input className="admin-input" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="social" />
        </div>
        <div>
          <label className="admin-label">Campaign name</label>
          <input className="admin-input" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="eid-sale" />
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 rounded-xl bg-cream/70 p-3 sm:flex-row sm:items-center">
        <code className="min-w-0 flex-1 text-xs break-all">{url}</code>
        <button type="button" onClick={copy} className="admin-btn shrink-0">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-soft">
        Short version: add <code>?ref=name</code> to any shop address, e.g. <code>{siteUrl}/?ref=ali-whatsapp-group</code>.
      </p>
    </section>
  );
}
