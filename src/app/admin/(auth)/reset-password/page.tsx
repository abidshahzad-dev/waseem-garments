'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogoMark } from '@/components/brand/logo';
import { createBrowserSupabase } from '@/lib/supabase/browser';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== confirm) return setError('The passwords do not match.');
    setBusy(true);
    const { error } = await createBrowserSupabase().auth.updateUser({ password });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    router.replace('/admin');
    router.refresh();
  };

  return (
    <div className="bg-dots flex min-h-screen items-center justify-center bg-cream px-4">
      <form onSubmit={submit} className="card w-full max-w-md space-y-5 p-8">
        <div className="flex items-center gap-3">
          <LogoMark />
          <p className="font-display text-xl font-bold">Choose a new password</p>
        </div>
        <input type="password" className="input" placeholder="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input type="password" className="input" placeholder="Repeat password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p className="text-sm font-semibold text-coral">{error}</p>}
        <button disabled={busy} className="btn btn-ink w-full">
          {busy ? 'Saving…' : 'Save password'}
        </button>
      </form>
    </div>
  );
}
