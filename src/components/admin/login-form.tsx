'use client';

import { Lock } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/browser';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [info, setInfo] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    const supabase = createBrowserSupabase();
    if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password` });
      setBusy(false);
      if (error) setError(error.message);
      else setInfo('If that email belongs to an admin, a reset link is on its way.');
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
      setBusy(false);
      return;
    }
    const next = params.get('next');
    router.replace(next && next.startsWith('/admin') ? next : '/admin');
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {mode === 'login' && (
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      )}
      {error && <p className="rounded-xl bg-coral/15 p-3 text-sm font-semibold text-coral-dark" role="alert">{error}</p>}
      {info && <p className="rounded-xl bg-mint/30 p-3 text-sm font-semibold">{info}</p>}
      <button disabled={busy} className="btn btn-ink w-full">
        <Lock className="h-4 w-4" /> {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Send reset link'}
      </button>
      <button type="button" onClick={() => setMode(mode === 'login' ? 'reset' : 'login')} className="w-full text-center text-sm font-semibold text-ink-soft underline">
        {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
      </button>
    </form>
  );
}
