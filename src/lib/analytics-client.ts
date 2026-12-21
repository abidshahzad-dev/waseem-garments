'use client';

/**
 * Our own analytics, browser side. Events are queued and sent in small batches to /api/track
 * (with sendBeacon when the page is closing). Anonymous: a random visitor id in localStorage,
 * nothing personal. Browsers that have opened the dashboard are not counted.
 */

export type TrackType = 'pageview' | 'search' | 'click' | 'add_to_cart' | 'checkout' | 'purchase';
export interface TrackData {
  path?: string;
  product_slug?: string | null;
  query?: string | null;
  results?: number | null;
  label?: string | null;
  value?: number | null;
}

const VISITOR_KEY = 'wg_vid';
const SESSION_KEY = 'wg_sid';
const INTERNAL_KEY = 'wg_internal';
const SESSION_MINUTES = 30;

type Pending = TrackData & { type: TrackType; path: string; landing?: boolean; referrer?: string | null; utm_source?: string | null; utm_medium?: string | null; utm_campaign?: string | null; ref?: string | null };

let queue: Pending[] = [];
let timer: number | undefined;

const randomId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

function store(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Marks this browser as the shop team's (set by the dashboard), so it is not counted. */
export function markInternal() {
  store()?.setItem(INTERNAL_KEY, '1');
}

function isInternal() {
  return store()?.getItem(INTERNAL_KEY) === '1';
}

function visitorId() {
  const s = store();
  let id = s?.getItem(VISITOR_KEY);
  if (!id) {
    id = randomId();
    s?.setItem(VISITOR_KEY, id);
  }
  return id;
}

/** A session ends after 30 minutes without activity, or when a campaign link is opened. */
function session(campaign: boolean): { id: string; isNew: boolean } {
  const s = store();
  const now = Date.now();
  try {
    const saved = JSON.parse(s?.getItem(SESSION_KEY) ?? 'null') as { id: string; last: number } | null;
    if (saved && !campaign && now - saved.last < SESSION_MINUTES * 60_000) {
      s?.setItem(SESSION_KEY, JSON.stringify({ id: saved.id, last: now }));
      return { id: saved.id, isNew: false };
    }
  } catch {}
  const id = randomId();
  s?.setItem(SESSION_KEY, JSON.stringify({ id, last: now }));
  return { id, isNew: true };
}

let sessionId: string | null = null;

function flush(useBeacon = false) {
  if (!queue.length || !sessionId) return;
  const body = JSON.stringify({ visitor_id: visitorId(), session_id: sessionId, events: queue.splice(0, 25) });
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
  } else {
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  }
  if (queue.length) flush(useBeacon);
}

function enqueue(event: Pending) {
  queue.push(event);
  window.clearTimeout(timer);
  timer = window.setTimeout(() => flush(), event.type === 'pageview' ? 800 : 1500);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => flush(true));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush(true));
}

/** Records a page view. The first one of a session also records where the visitor came from. */
export function trackPageview(path: string, search: string) {
  if (isInternal()) return;
  const params = new URLSearchParams(search);
  const utm = { utm_source: params.get('utm_source'), utm_medium: params.get('utm_medium'), utm_campaign: params.get('utm_campaign'), ref: params.get('ref') };
  const campaign = Boolean(utm.utm_source || utm.utm_campaign || utm.ref);
  const s = session(campaign);
  sessionId = s.id;
  enqueue({ type: 'pageview', path, ...(s.isNew ? { landing: true, referrer: document.referrer || null, ...utm } : {}) });
}

/** Records any other event on the current page. */
export function track(type: Exclude<TrackType, 'pageview'>, data: TrackData = {}) {
  if (typeof window === 'undefined' || isInternal()) return;
  sessionId = session(false).id;
  enqueue({ type, path: data.path ?? window.location.pathname, ...data });
  if (type === 'purchase' || type === 'checkout') flush();
}
