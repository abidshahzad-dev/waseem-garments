'use client';

import { useState } from 'react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy');
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      setState('done');
      setMessage('You are on the list. Welcome in.');
      setEmail('');
    } else {
      setState('error');
      setMessage(body.error ?? 'Could not subscribe. Please try again.');
    }
  };

  return (
    <form onSubmit={submit} className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          autoComplete="email"
          className="h-14 min-w-0 flex-1 border border-white/40 bg-white/5 px-5 text-base text-white placeholder:text-white/60 focus:border-white focus:outline-none"
        />
        <button disabled={state === 'busy'} className="btn btn-white h-14 px-8">
          {state === 'busy' ? 'Joining…' : 'Subscribe'}
        </button>
      </div>
      {message && (
        <p className={`mt-3 text-sm ${state === 'done' ? 'text-white' : 'text-white'}`} role="status">
          {message}
        </p>
      )}
    </form>
  );
}
