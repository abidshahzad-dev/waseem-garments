'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveSettings } from '@/app/admin/actions/content';
import type { SiteSettings } from '@/lib/types';
import { SingleImageUploader } from './image-uploader';

type Field = { key: keyof SiteSettings; label: string; type?: 'text' | 'textarea' | 'number' | 'image'; hint?: string };

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: 'Home page',
    fields: [
      { key: 'announcement', label: 'Announcement bar' },
      { key: 'heroTitle', label: 'Welcome heading (under the slider)' },
      { key: 'heroSubtitle', label: 'Welcome text', type: 'textarea' },
    ],
  },
  {
    title: 'Home slider — slide 1',
    fields: [
      { key: 'slide1Title', label: 'Headline', hint: 'Leave empty to hide this slide.' },
      { key: 'slide1Button', label: 'Button text' },
      { key: 'slide1Text', label: 'Short text', type: 'textarea' },
      { key: 'slide1Link', label: 'Button link', hint: 'For example /collections/winter or /shop?department=men' },
      { key: 'slide1Image', label: 'Wide photo (best 2400 × 1200 px, landscape)', type: 'image' },
    ],
  },
  {
    title: 'Home slider — slide 2',
    fields: [
      { key: 'slide2Title', label: 'Headline', hint: 'Leave empty to hide this slide.' },
      { key: 'slide2Button', label: 'Button text' },
      { key: 'slide2Text', label: 'Short text', type: 'textarea' },
      { key: 'slide2Link', label: 'Button link', hint: 'For example /collections/winter or /shop?department=men' },
      { key: 'slide2Image', label: 'Wide photo (best 2400 × 1200 px, landscape)', type: 'image' },
    ],
  },
  {
    title: 'Home slider — slide 3',
    fields: [
      { key: 'slide3Title', label: 'Headline', hint: 'Leave empty to hide this slide.' },
      { key: 'slide3Button', label: 'Button text' },
      { key: 'slide3Text', label: 'Short text', type: 'textarea' },
      { key: 'slide3Link', label: 'Button link', hint: 'For example /collections/winter or /shop?department=men' },
      { key: 'slide3Image', label: 'Wide photo (best 2400 × 1200 px, landscape)', type: 'image' },
    ],
  },
  {
    title: 'About page',
    fields: [
      { key: 'aboutTitle', label: 'About title' },
      { key: 'aboutText', label: 'About text', type: 'textarea', hint: 'Leave an empty line between paragraphs.' },
      { key: 'storyImage', label: 'Workshop / team photo', type: 'image' },
    ],
  },
  {
    title: 'Contact details',
    fields: [
      { key: 'phone', label: 'Phone' },
      { key: 'whatsapp', label: 'WhatsApp number (with country code, e.g. 923001234567)' },
      { key: 'email', label: 'Email' },
      { key: 'address', label: 'Shop address' },
      { key: 'openingHours', label: 'Opening hours' },
      { key: 'instagram', label: 'Instagram link' },
      { key: 'facebook', label: 'Facebook link' },
      { key: 'tiktok', label: 'TikTok link' },
    ],
  },
  {
    title: 'Delivery & payment',
    fields: [
      { key: 'currency', label: 'Currency symbol' },
      { key: 'shippingFee', label: 'Delivery fee', type: 'number' },
      { key: 'freeShippingOver', label: 'Free delivery on orders over', type: 'number' },
      { key: 'bankDetails', label: 'Bank transfer details (shown at checkout)', type: 'textarea' },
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
      {GROUPS.map((group) => (
        <section key={group.title} className="admin-card">
          <h2 className="mb-4 font-display text-lg font-bold">{group.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {group.fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' || f.type === 'image' ? 'md:col-span-2' : ''}>
                <label className="admin-label">{f.label}</label>
                {f.type === 'textarea' ? (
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
