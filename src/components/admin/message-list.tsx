'use client';

import { Download, Mail, MailOpen, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { deleteMessage, setMessageRead } from '@/app/admin/actions/content';
import { cn, formatDateTime } from '@/lib/format';
import type { Message } from '@/lib/types';

export function MessageList({ messages, subscribers }: { messages: Message[]; subscribers: { email: string; created_at: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) alert(res.error);
      router.refresh();
    });

  const exportCsv = () => {
    const csv = ['email,joined', ...subscribers.map((s) => `${s.email},${s.created_at}`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'subscribers.csv' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn('grid gap-6 xl:grid-cols-[1fr_320px]', pending && 'opacity-70')}>
      <div className="space-y-3">
        {messages.length === 0 && <div className="admin-card text-center text-sm text-ink-soft">No messages yet.</div>}
        {messages.map((m) => (
          <article key={m.id} className={cn('admin-card', !m.is_read && 'border-l-4 border-l-coral')}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold">
                  {m.name} {!m.is_read && <span className="ml-1 rounded-full bg-coral px-2 py-0.5 text-[10px] text-white uppercase">New</span>}
                </p>
                <p className="text-xs text-ink-soft">
                  <a href={`mailto:${m.email}`} className="underline">
                    {m.email}
                  </a>
                  {m.phone && <> · {m.phone}</>} · {formatDateTime(m.created_at)}
                </p>
              </div>
              <div className="flex gap-1">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? 'Your message'}`)}`} className="admin-btn-light px-3 py-1.5 text-xs">
                  Reply
                </a>
                <button type="button" onClick={() => run(() => setMessageRead(m.id, !m.is_read))} className="rounded-lg p-2 hover:bg-cream" title={m.is_read ? 'Mark unread' : 'Mark read'}>
                  {m.is_read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                </button>
                <button type="button" onClick={() => confirm('Delete this message?') && run(() => deleteMessage(m.id))} className="rounded-lg p-2 text-red-700 hover:bg-red-50" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {m.subject && <p className="mt-3 text-sm font-bold">{m.subject}</p>}
            <p className="mt-1 text-sm whitespace-pre-line">{m.message}</p>
          </article>
        ))}
      </div>
      <aside className="admin-card self-start">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Newsletter ({subscribers.length})</h2>
          {subscribers.length > 0 && (
            <button type="button" onClick={exportCsv} className="rounded-lg p-2 hover:bg-cream" title="Download CSV">
              <Download className="h-4 w-4" />
            </button>
          )}
        </div>
        <ul className="mt-3 max-h-96 divide-y divide-line overflow-y-auto text-sm">
          {subscribers.map((s) => (
            <li key={s.email} className="py-2">
              {s.email}
            </li>
          ))}
          {subscribers.length === 0 && <li className="py-2 text-ink-soft">No subscribers yet.</li>}
        </ul>
      </aside>
    </div>
  );
}
