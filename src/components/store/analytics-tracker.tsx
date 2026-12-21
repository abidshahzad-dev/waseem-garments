'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { track, trackPageview } from '@/lib/analytics-client';

/** Page views on every route change, plus clicks on buttons and links (shown in Dashboard -> Analytics). */
function Tracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    trackPageview(pathname, search);
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-track], a, button');
      if (!el || el.closest('[data-no-track]')) return;
      // textContent, not innerText, so CSS upper-casing does not change the label; prices are dropped
      // so "Add to bag · Rs 2,950" and "Add to bag · Rs 1,450" count as one button.
      const name = (el.dataset.track || el.getAttribute('aria-label') || el.textContent || el.title || '')
        .replace(/[·|-]?\s*(Rs\.?|PKR)\s*[\d,]+(\.\d+)?/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 50);
      if (!name) return;
      const href = el instanceof HTMLAnchorElement ? el.getAttribute('href') : null;
      const to = href && !href.startsWith('#') ? ` → ${href.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40)}` : '';
      track('click', { label: `${name}${to}`.slice(0, 80) });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}

export function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <Tracker />
    </Suspense>
  );
}

/** Put on the search results page: records the search words and how many products matched. */
export function TrackSearch({ query, results }: { query: string; results: number }) {
  useEffect(() => {
    if (query.trim()) track('search', { query: query.trim().slice(0, 120), results });
  }, [query, results]);
  return null;
}
