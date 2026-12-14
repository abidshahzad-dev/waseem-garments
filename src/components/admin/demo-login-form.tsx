'use client';

import { useActionState } from 'react';
import { demoSignIn } from '@/app/admin/actions/auth';

/** Sign-in for the read-only demo dashboard (only shown while Supabase is not connected). */
export function DemoLoginForm({ email, password }: { email: string; password: string }) {
  const [state, action, pending] = useActionState(demoSignIn, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      <div className="rounded-2xl bg-sun/30 p-4 text-sm leading-relaxed">
        <p className="font-semibold">Demo dashboard</p>
        <p className="mt-1">
          Supabase is not connected yet, so you can look around with sample data. Nothing you change is saved. Demo login: <strong>{email}</strong> / <strong>{password}</strong>
        </p>
      </div>
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" defaultValue={email} />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" defaultValue={password} />
      </div>
      {state?.error && (
        <p className="rounded-xl bg-coral/15 p-3 text-sm font-semibold text-coral-dark" role="alert">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="btn btn-ink w-full">
        {pending ? 'Signing in…' : 'Open demo dashboard'}
      </button>
      <p className="text-xs text-ink-soft">To manage the real shop, connect Supabase and create your admin account (steps in README.md).</p>
    </form>
  );
}
