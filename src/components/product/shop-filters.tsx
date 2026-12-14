'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { cn } from '@/lib/format';
import { isOpenDepartment, KIDS_ONLY } from '@/lib/store-config';
import type { Category } from '@/lib/types';

const DEPARTMENTS = [
  { value: 'boys', label: 'Boys (2–12 years)' },
  { value: 'girls', label: 'Girls (2–12 years)' },
  { value: 'baby', label: 'Baby (0–24 months)' },
  { value: 'kids', label: 'All kids' },
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
].filter((d) => (d.value === 'kids' ? !KIDS_ONLY : isOpenDepartment(d.value)));

const SEASONS = [
  { value: 'summer', label: 'Summer' },
  { value: 'winter', label: 'Winter' },
  { value: 'festive', label: 'Festive' },
  { value: 'all', label: 'All season' },
];

const PRICES = [
  { label: 'Under Rs 1,500', min: undefined, max: 1500 },
  { label: 'Rs 1,500 – 3,000', min: 1500, max: 3000 },
  { label: 'Rs 3,000 – 5,000', min: 3000, max: 5000 },
  { label: 'Over Rs 5,000', min: 5000, max: undefined },
];

const LABELS: Record<string, string> = { q: 'Search', department: 'For', season: 'Season', category: 'Category', size: 'Size', color: 'Colour', min: 'From', max: 'To', sale: 'Sale' };

function useParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    const qs = next.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { params, set, pending };
}

export function SortSelect() {
  const { params, set } = useParamUpdater();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-soft">Sort</span>
      <select value={params.get('sort') ?? 'new'} onChange={(e) => set({ sort: e.target.value })} className="h-10 border border-line bg-paper px-4 text-sm focus:border-ink focus:outline-none">
        <option value="new">Newest</option>
        <option value="popular">Most popular</option>
        <option value="price-asc">Price, low to high</option>
        <option value="price-desc">Price, high to low</option>
      </select>
    </label>
  );
}

export function ShopFilters({ categories, sizes, colors }: { categories: Category[]; sizes: string[]; colors: { name: string; hex: string }[]; currency?: string }) {
  const { params, set, pending } = useParamUpdater();
  const [open, setOpen] = useState(false);
  const toggle = (key: string, value: string) => set({ [key]: params.get(key) === value ? undefined : value });
  const active = Object.keys(LABELS).filter((k) => params.get(k));
  const valueLabel = (k: string) => {
    const v = params.get(k) ?? '';
    if (k === 'sale') return 'On sale';
    if (k === 'min' || k === 'max') return `${LABELS[k]} Rs ${v}`;
    if (k === 'category') return categories.find((c) => c.slug === v)?.name ?? v;
    if (k === 'department') return DEPARTMENTS.find((d) => d.value === v)?.label ?? v;
    if (k === 'season') return SEASONS.find((s) => s.value === v)?.label ?? v;
    return v;
  };

  const panel = (
    <div className={cn('space-y-7 transition-opacity', pending && 'opacity-50')}>
      {active.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-sans text-sm font-semibold tracking-normal">Selected</h3>
            <button type="button" className="text-sm font-semibold text-brand underline underline-offset-4" onClick={() => set(Object.fromEntries(active.map((k) => [k, undefined])))}>
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {active.map((k) => (
              <button key={k} type="button" onClick={() => set({ [k]: undefined })} className="chip chip-active gap-1.5" aria-label={`Remove filter ${valueLabel(k)}`}>
                {valueLabel(k)}
                <X className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      )}

      <Group title="Shop for">
        <div className="flex flex-wrap gap-2">
          {DEPARTMENTS.map((d) => (
            <button key={d.value} type="button" onClick={() => toggle('department', d.value)} aria-pressed={params.get('department') === d.value} className={cn('chip', params.get('department') === d.value && 'chip-active')}>
              {d.label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Season">
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => (
            <button key={s.value} type="button" onClick={() => toggle('season', s.value)} aria-pressed={params.get('season') === s.value} className={cn('chip', params.get('season') === s.value && 'chip-active')}>
              {s.label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Category">
        <ul className="-mx-2">
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => toggle('category', c.slug)}
                aria-pressed={params.get('category') === c.slug}
                className={cn('flex min-h-10 w-full items-center justify-between px-2 text-left text-[15px] transition hover:bg-stone', params.get('category') === c.slug && 'font-semibold')}
              >
                {c.name}
                {params.get('category') === c.slug && <span className="h-2 w-2 rounded-full bg-brand" />}
              </button>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Size">
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button key={s} type="button" onClick={() => toggle('size', s)} aria-pressed={params.get('size') === s} className={cn('chip min-w-12 justify-center px-3', params.get('size') === s && 'chip-active')}>
              {s}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Colour">
        <div className="flex flex-wrap gap-2.5">
          {colors.map((c) => (
            <button
              key={c.name}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={params.get('color') === c.name}
              onClick={() => toggle('color', c.name)}
              className={cn('h-9 w-9 rounded-full ring-1 ring-black/15 transition', params.get('color') === c.name && 'ring-2 ring-ink ring-offset-2')}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </Group>

      <Group title="Price">
        <div className="flex flex-col gap-2">
          {PRICES.map((p) => {
            const on = params.get('min') === (p.min?.toString() ?? null) && params.get('max') === (p.max?.toString() ?? null);
            return (
              <button key={p.label} type="button" onClick={() => set(on ? { min: undefined, max: undefined } : { min: p.min?.toString(), max: p.max?.toString() })} aria-pressed={on} className={cn('chip justify-start', on && 'chip-active')}>
                {p.label}
              </button>
            );
          })}
          <button type="button" onClick={() => toggle('sale', '1')} aria-pressed={params.get('sale') === '1'} className={cn('chip justify-start', params.get('sale') === '1' && 'chip-active')}>
            On sale only
          </button>
        </div>
      </Group>
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-light btn-sm w-full lg:hidden">
        <SlidersHorizontal className="h-4 w-4" /> Filter {active.length > 0 && `(${active.length})`}
      </button>
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">{panel}</div>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] animate-pop-in overflow-y-auto rounded-t-3xl bg-paper p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-medium">Filter</h2>
              <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-stone" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {panel}
            <button type="button" onClick={() => setOpen(false)} className="btn btn-primary sticky bottom-0 mt-8 w-full">
              Show results
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line pt-5">
      <h3 className="mb-3 font-sans text-sm font-semibold tracking-normal">{title}</h3>
      {children}
    </div>
  );
}
