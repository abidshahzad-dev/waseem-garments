import { z } from 'zod';
import { rateLimited, readJson } from '@/lib/api';
import { hasServiceRole } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * POST /api/track — our own analytics (see components/store/analytics-tracker.tsx).
 * Takes a small batch of anonymous events from the shop and stores them in analytics_events.
 * No IP address, name or email is stored. Always answers 204 so the shop never waits on it.
 */

const text = (max: number) => z.string().trim().max(max).optional().nullable();

const eventSchema = z.object({
  type: z.enum(['pageview', 'search', 'click', 'add_to_cart', 'checkout', 'purchase']),
  path: z.string().max(300).default('/'),
  product_slug: text(120),
  query: text(120),
  results: z.number().int().min(0).max(100000).optional().nullable(),
  label: text(80),
  value: z.number().min(0).max(100_000_000).optional().nullable(),
  landing: z.boolean().optional(),
  referrer: text(500),
  utm_source: text(80),
  utm_medium: text(80),
  utm_campaign: text(120),
  ref: text(80),
});

const batchSchema = z.object({
  visitor_id: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/),
  session_id: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/),
  events: z.array(eventSchema).min(1).max(25),
});

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp\/|curl|wget|python|axios|node-fetch/i;
const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu|ecosia)\./i;
const SOCIAL = /(^|\.)(facebook|fb|instagram|tiktok|twitter|x|t|linkedin|pinterest|youtube|reddit|snapchat|threads)\.(com|co|me|net)$|l\.facebook|lm\.facebook|whatsapp|wa\.me/i;
const EMAIL = /mail\.|outlook|yahoo\.mail/i;

function deviceOf(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|android/i.test(ua)) return 'mobile';
  return 'desktop';
}

function hostOf(referrer: string | null | undefined, ownHost: string) {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    return host && host !== ownHost.replace(/^www\./, '') ? host : null;
  } catch {
    return null;
  }
}

function channelOf(e: { utm_source?: string | null; utm_medium?: string | null; ref?: string | null }, referrer: string | null) {
  const medium = (e.utm_medium ?? '').toLowerCase();
  if (medium === 'email' || (referrer && EMAIL.test(referrer))) return 'email';
  if (e.utm_source || e.utm_medium || e.ref) {
    if (/social|facebook|instagram|tiktok|whatsapp/.test(medium) || /facebook|instagram|tiktok|whatsapp/i.test(e.utm_source ?? '')) return 'social';
    if (/cpc|ppc|paid|ads/.test(medium)) return 'paid';
    return 'campaign';
  }
  if (!referrer) return 'direct';
  if (SEARCH.test(referrer)) return 'search';
  if (SOCIAL.test(referrer)) return 'social';
  return 'referral';
}

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const ua = request.headers.get('user-agent') ?? '';
  if (!ua || BOT.test(ua) || !hasServiceRole()) return done;
  if (rateLimited(request, 'track', 120)) return done;

  const parsed = batchSchema.safeParse(await readJson(request));
  if (!parsed.success) return done;

  const ownHost = new URL(request.url).hostname;
  const device = deviceOf(ua);
  const country = request.headers.get('x-vercel-ip-country')?.slice(0, 2) || null;
  const { visitor_id, session_id, events } = parsed.data;

  const rows = events.map((e) => {
    const path = e.path.startsWith('/') ? e.path.split('?')[0].split('#')[0].slice(0, 200) : '/';
    const referrer = e.landing ? hostOf(e.referrer, ownHost) : null;
    const productSlug = e.product_slug ?? (e.type === 'pageview' && path.startsWith('/product/') ? decodeURIComponent(path.slice('/product/'.length)).slice(0, 120) : null);
    return {
      type: e.type,
      visitor_id,
      session_id,
      path,
      product_slug: productSlug || null,
      query: e.query || null,
      results: e.results ?? null,
      label: e.label || null,
      value: e.value ?? null,
      landing: Boolean(e.landing),
      referrer,
      channel: e.landing ? channelOf(e, referrer) : null,
      utm_source: e.landing ? e.utm_source || null : null,
      utm_medium: e.landing ? e.utm_medium || null : null,
      utm_campaign: e.landing ? e.utm_campaign || null : null,
      ref: e.landing ? e.ref || null : null,
      device,
      country,
    };
  });

  const { error } = await createServiceClient().from('analytics_events').insert(rows);
  if (error) console.error('analytics insert failed', error.message);
  return done;
}
