'use client';

import { Trash2, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { addAdmin, removeAdmin } from '@/app/admin/actions/setup';
import { formatDate } from '@/lib/format';

export function TeamManager({ admins, currentUserId }: { admins: { user_id: string; email: string; created_at: string }[]; currentUserId: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await addAdmin({ email, password });
      setMsg(res.ok ? { ok: true, text: res.message ?? 'Added' } : { ok: false, text: res.error });
      if (res.ok) {
        setEmail('');
        setPassword('');
        router.refresh();
      }
    });
  };

  const remove = (id: string, mail: string) => {
    if (!confirm(`Remove dashboard access for ${mail}?`)) return;
    start(async () => {
      const res = await removeAdmin(id);
      if (!res.ok) alert(res.error);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
            <tr>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Added</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {admins.map((a) => (
              <tr key={a.user_id}>
                <td className="px-5 py-3 font-bold">
                  {a.email} {a.user_id === currentUserId && <span className="ml-1 text-xs font-normal text-ink-soft">(you)</span>}
                </td>
                <td className="px-5 py-3 text-ink-soft">{formatDate(a.created_at)}</td>
                <td className="px-5 py-3 text-right">
                  {a.user_id !== currentUserId && (
                    <button type="button" onClick={() => remove(a.user_id, a.email)} className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label={`Remove ${a.email}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={add} className="admin-card space-y-4 self-start">
        <h2 className="font-display text-lg font-bold">Add an admin</h2>
        <div>
          <label className="admin-label">Email</label>
          <input type="email" required className="admin-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="admin-label">Temporary password</label>
          <input type="password" required minLength={8} autoComplete="new-password" className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="mt-1 text-xs text-ink-soft">Share it privately. They can change it with “Forgot password”.</p>
        </div>
        {msg && <p className={`text-sm font-bold ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>}
        <button disabled={pending} className="admin-btn w-full">
          <UserPlus className="h-4 w-4" /> {pending ? 'Adding…' : 'Add admin'}
        </button>
      </form>
    </div>
  );
}
