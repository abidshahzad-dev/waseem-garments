'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveSettings } from '@/app/admin/actions/content';
import type { SiteSettings } from '@/lib/types';
import { SingleImageUploader } from './image-uploader';

type Field = { key: keyof SiteSettings; label: string; type?: 'text' | 'textarea' | 'long' | 'number' | 'image'; hint?: string };

const PHOTO_HINT = 'Leave empty to show the sample photo.';
const MD_HINT = 'Leave empty to use the built-in text. Format like a blog post: ## Heading, - list item, **bold**, [link](/contact). Leave an empty line between paragraphs.';

const GROUPS: { id: string; title: string; intro?: string; fields: Field[] }[] = [
  {
    id: 'home',
    title: 'Home page: welcome',
    fields: [
      { key: 'announcement', label: 'Announcement bar (top of every page)', hint: 'Leave empty to hide the bar.' },
      { key: 'heroTitle', label: 'Welcome heading (under the slider)' },
      { key: 'heroSubtitle', label: 'Welcome text', type: 'textarea' },
    ],
  },
  ...([1, 2, 3] as const).map((n) => ({
    id: `slide${n}`,
    title: `Home slider: slide ${n}`,
    fields: [
      { key: `slide${n}Title` as const, label: 'Headline', hint: 'Leave empty to hide this slide.' },
      { key: `slide${n}Button` as const, label: 'Button text' },
      { key: `slide${n}Text` as const, label: 'Short text', type: 'textarea' as const },
      { key: `slide${n}Link` as const, label: 'Button link', hint: 'For example /collections/winter or /shop?department=boys' },
      { key: `slide${n}Image` as const, label: 'Wide photo (best 2400 × 1200 px, landscape)', type: 'image' as const },
    ],
  })),
  {
    id: 'departments',
    title: 'Home page: department tiles',
    intro: 'The large Boys / Girls / Baby photos under the welcome text. Portrait photos (4:5) look best.',
    fields: [
      { key: 'deptBoysText', label: 'Boys: line under the title' },
      { key: 'deptBoysImage', label: 'Boys: photo', type: 'image', hint: PHOTO_HINT },
      { key: 'deptGirlsText', label: 'Girls: line under the title' },
      { key: 'deptGirlsImage', label: 'Girls: photo', type: 'image', hint: PHOTO_HINT },
      { key: 'deptBabyText', label: 'Baby: line under the title' },
      { key: 'deptBabyImage', label: 'Baby: photo', type: 'image', hint: PHOTO_HINT },
      { key: 'newInTitle', label: '"New arrivals" heading' },
      { key: 'newInText', label: '"New arrivals" text' },
    ],
  },
  {
    id: 'boys',
    title: 'Home page: boys spotlight',
    fields: [
      { key: 'boysEyebrow', label: 'Small line above the heading' },
      { key: 'boysTitle', label: 'Heading' },
      { key: 'boysText', label: 'Text', type: 'textarea' },
      { key: 'boysButton', label: 'Button text' },
      { key: 'boysImage', label: 'Photo (portrait 4:5)', type: 'image', hint: PHOTO_HINT },
      ...([1, 2, 3] as const).flatMap((n) => [
        { key: `boysAge${n}Label` as const, label: `Age box ${n}: title`, hint: n === 1 ? 'Leave a title empty to hide that box.' : undefined },
        { key: `boysAge${n}Text` as const, label: `Age box ${n}: text` },
        { key: `boysAge${n}Size` as const, label: `Age box ${n}: size it filters by`, hint: 'A size exactly as used on products, e.g. 6Y or S (4-5Y).' },
      ]),
    ],
  },
  {
    id: 'seasons',
    title: 'Home page: categories, seasons & Eid banner',
    fields: [
      { key: 'categoriesTitle', label: '"Shop by category" heading', hint: 'Category photos are set in Dashboard → Categories.' },
      { key: 'winterTitle', label: 'Winter banner: title', hint: 'Leave empty to hide this banner.' },
      { key: 'winterText', label: 'Winter banner: text' },
      { key: 'winterLink', label: 'Winter banner: link' },
      { key: 'winterImage', label: 'Winter banner: photo (landscape 4:3)', type: 'image', hint: PHOTO_HINT },
      { key: 'summerTitle', label: 'Summer banner: title', hint: 'Leave empty to hide this banner.' },
      { key: 'summerText', label: 'Summer banner: text' },
      { key: 'summerLink', label: 'Summer banner: link' },
      { key: 'summerImage', label: 'Summer banner: photo (landscape 4:3)', type: 'image', hint: PHOTO_HINT },
      { key: 'festiveEyebrow', label: 'Eid banner: small line above the title' },
      { key: 'festiveTitle', label: 'Eid banner: title' },
      { key: 'festiveText', label: 'Eid banner: text', type: 'textarea' },
      { key: 'festiveButton', label: 'Eid banner: button text' },
      { key: 'festiveLink', label: 'Eid banner: button link' },
      { key: 'festiveImage', label: 'Eid banner: photo (portrait 4:5)', type: 'image', hint: PHOTO_HINT },
      { key: 'journalText', label: 'Journal section text' },
    ],
  },
  {
    id: 'services',
    title: 'Home page: service strip',
    intro: 'The four promises at the bottom of the home page. In the text you can use {free} (free-delivery amount), {fee} (delivery fee) and {hours} (opening hours).',
    fields: ([1, 2, 3, 4] as const).flatMap((n) => [
      { key: `service${n}Title` as const, label: `Service ${n}: title` },
      { key: `service${n}Text` as const, label: `Service ${n}: text` },
    ]),
  },
  {
    id: 'menu',
    title: 'Menu & footer',
    intro: 'Photos shown in the drop-down menus on desktop (portrait 3:4).',
    fields: [
      { key: 'menuBoysImage', label: 'Boys menu photo', type: 'image', hint: PHOTO_HINT },
      { key: 'menuGirlsImage', label: 'Girls menu photo', type: 'image', hint: PHOTO_HINT },
      { key: 'menuBabyImage', label: 'Baby menu photo', type: 'image', hint: PHOTO_HINT },
      { key: 'footerNewsletterText', label: 'Footer newsletter text' },
      { key: 'footerPaymentNote', label: 'Footer payment line' },
    ],
  },
  {
    id: 'sizes',
    title: 'Size options',
    intro:
      'The size presets you can pick when adding a product. One preset per line: a name, a colon, then the sizes separated by commas. Any size text works: ages (6Y), letters (S) or letters with an age (S (4-5Y)).',
    fields: [{ key: 'sizePresets', label: 'Size presets', type: 'long', hint: 'Example: Kids S–XL with age: S (4-5Y), M (6-7Y), L (8-9Y), XL (10-11Y)' }],
  },
  {
    id: 'about',
    title: 'About page',
    fields: [
      { key: 'aboutTitle', label: 'About title' },
      { key: 'aboutText', label: 'About text', type: 'textarea', hint: 'Leave an empty line between paragraphs.' },
      { key: 'storyImage', label: 'Workshop / team photo', type: 'image', hint: PHOTO_HINT },
    ],
  },
  {
    id: 'pages',
    title: 'Help pages',
    fields: [
      { key: 'pageShipping', label: 'Shipping & returns page', type: 'long', hint: MD_HINT },
      { key: 'pageTerms', label: 'Terms & conditions page', type: 'long', hint: MD_HINT },
      { key: 'pagePrivacy', label: 'Privacy policy page', type: 'long', hint: MD_HINT },
      {
        key: 'faqText',
        label: 'FAQs',
        type: 'long',
        hint: 'Leave empty to use the built-in questions. Write each question on its own line with the answer on the next line, and leave an empty line between questions.',
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact details',
    fields: [
      { key: 'phone', label: 'Phone' },
      { key: 'whatsapp', label: 'WhatsApp number (with country code, e.g. 923001234567)' },
      { key: 'email', label: 'Email' },
      { key: 'address', label: 'Shop address' },
      { key: 'openingHours', label: 'Opening hours' },
      { key: 'instagram', label: 'Instagram link', hint: 'Leave empty to hide the icon.' },
      { key: 'facebook', label: 'Facebook link', hint: 'Leave empty to hide the icon.' },
      { key: 'tiktok', label: 'TikTok link', hint: 'Leave empty to hide the icon.' },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery & payment',
    fields: [
      { key: 'currency', label: 'Currency symbol' },
      { key: 'shippingFee', label: 'Delivery fee', type: 'number' },
      { key: 'freeShippingOver', label: 'Free delivery on orders over', type: 'number' },
      { key: 'bankDetails', label: 'Bank transfer details (shown at checkout and in emails)', type: 'textarea' },
    ],
  },
];

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteSettings>(settings);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (key: keyof SiteSettings, value: string) => setValues((v) => ({ ...v, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await saveSettings(values as unknown as Record<string, string | number>);
      setMsg(res.ok ? { ok: true, text: 'Saved ✓ — the shop is updated.' } : { ok: false, text: res.error });
      if (res.ok) router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <nav className="admin-card flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Settings sections">
        {GROUPS.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="font-bold text-ink-soft hover:text-brand">
            {g.title}
          </a>
        ))}
      </nav>
      {GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="admin-card scroll-mt-20">
          <h2 className="font-display text-lg font-bold">{group.title}</h2>
          {group.intro && <p className="mt-1 text-sm text-ink-soft">{group.intro}</p>}
          <div className="mb-4" />
          <div className="grid gap-4 md:grid-cols-2">
            {group.fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' || f.type === 'long' || f.type === 'image' ? 'md:col-span-2' : ''}>
                <label className="admin-label">{f.label}</label>
                {f.type === 'long' ? (
                  <textarea rows={10} className="admin-input font-mono text-[13px]" value={String(values[f.key])} onChange={(e) => set(f.key, e.target.value)} />
                ) : f.type === 'textarea' ? (
                  <textarea rows={4} className="admin-input" value={String(values[f.key])} onChange={(e) => set(f.key, e.target.value)} />
                ) : f.type === 'image' ? (
                  <SingleImageUploader value={String(values[f.key])} onChange={(url) => set(f.key, url)} folder="site" />
                ) : (
                  <input type={f.type === 'number' ? 'number' : 'text'} min={0} className="admin-input" value={String(values[f.key])} onChange={(e) => set(f.key, e.target.value)} />
                )}
                {f.hint && <p className="mt-1 text-xs text-ink-soft">{f.hint}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-4 flex items-center justify-end gap-3 rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur">
        {msg && <span className={`text-sm font-bold ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</span>}
        <button disabled={pending} className="admin-btn">
          {pending ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}
