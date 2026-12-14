'use client';

import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';

const MAX_MB = 5;
type UploadTicket =
  | { provider: 'supabase' }
  | { provider: 's3'; uploadUrl: string; publicUrl: string; headers: Record<string, string> };

/** Supabase Storage fallback (public "media" bucket), used when S3 is not set up. */
async function uploadToSupabase(file: File, folder: string): Promise<string> {
  const supabase = createBrowserSupabase();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/**
 * Uploads images and returns their public URLs.
 * The server signs a short-lived Amazon S3 upload link (POST /api/admin/upload) and the browser
 * sends the photo straight to S3. Without S3 settings it falls back to Supabase Storage.
 */
async function uploadFiles(files: File[], folder: string): Promise<string[]> {
  if (!isSupabaseConfigured()) throw new Error('Demo mode: photo uploads need Supabase. Connect it to upload images.');
  const urls: string[] = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image`);
    if (file.size > MAX_MB * 1024 * 1024) throw new Error(`${file.name} is larger than ${MAX_MB} MB`);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder, contentType: file.type, size: file.size }),
    });
    const body = (await res.json().catch(() => ({}))) as { data?: UploadTicket; error?: string };
    if (!res.ok || !body.data) throw new Error(body.error || `Upload of ${file.name} failed`);
    const ticket = body.data;
    if (ticket.provider === 'supabase') {
      urls.push(await uploadToSupabase(file, folder));
      continue;
    }
    const put = await fetch(ticket.uploadUrl, { method: 'PUT', headers: ticket.headers, body: file }).catch(() => null);
    if (!put?.ok) throw new Error(`Could not upload ${file.name} to S3. Check the bucket's CORS settings (see README).`);
    urls.push(ticket.publicUrl);
  }
  return urls;
}

export function ImagesUploader({ value, onChange, folder = 'products', max = 8 }: { value: string[]; onChange: (urls: string[]) => void; folder?: string; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setError('');
    try {
      const urls = await uploadFiles([...list].slice(0, max - value.length), folder);
      onChange([...value, ...urls]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-cream">
            <Image src={url} alt="" fill sizes="160px" className="object-cover" />
            {i === 0 && <span className="absolute top-1 left-1 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-cream">MAIN</span>}
            <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100">
              <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} className="rounded bg-white/90 p-1 disabled:opacity-30" aria-label="Move left">
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => onChange(value.filter((u) => u !== url))} className="rounded bg-red-600 p-1 text-white" aria-label="Remove image">
                <X className="h-3.5 w-3.5" />
              </button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, i + 1)} className="rounded bg-white/90 p-1 disabled:opacity-30" aria-label="Move right">
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
          >
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
            {busy ? 'Uploading…' : 'Add images'}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
      {error && <p className="mt-2 text-sm font-bold text-red-700">{error}</p>}
      <p className="mt-2 text-xs text-ink-soft">JPG, PNG or WebP up to {MAX_MB} MB. The first image is the main photo. Square (1:1) or 4:5 photos look best.</p>
    </div>
  );
}

export function SingleImageUploader({ value, onChange, folder = 'site' }: { value: string; onChange: (url: string) => void; folder?: string }) {
  return <ImagesUploader value={value ? [value] : []} onChange={(urls) => onChange(urls[urls.length - 1] ?? '')} folder={folder} max={1} />;
}
