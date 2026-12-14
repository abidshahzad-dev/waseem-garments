'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { contactSchema, fieldErrors } from '@/lib/validation';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState('');

  const update = (key: keyof typeof EMPTY, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setStatus('busy');
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    }).catch(() => null);
    if (res?.ok) {
      setStatus('sent');
      setForm(EMPTY);
    } else {
      const body = res ? await res.json().catch(() => ({})) : {};
      setServerError(body.error ?? 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="mt-8 animate-pop-in border border-line bg-stone p-8 text-center">
        <p className="font-display text-2xl font-bold">Message sent!</p>
        <p className="mt-2 text-ink-soft">Thank you — we will get back to you very soon.</p>
        <button type="button" onClick={() => setStatus('idle')} className="btn btn-light btn-sm mt-6">
          Send another
        </button>
      </div>
    );
  }

  const field = (key: keyof typeof EMPTY, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={`c-${key}`}>
        {label}
      </label>
      <input id={`c-${key}`} className="input" value={form[key]} onChange={(e) => update(key, e.target.value)} aria-invalid={!!errors[key]} {...props} />
      {errors[key] && <p className="mt-1 text-sm font-semibold text-accent">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
      {field('name', 'Your name', { autoComplete: 'name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}
      {field('subject', 'Subject (optional)')}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-message">
          Message
        </label>
        <textarea id="c-message" rows={5} className="input" value={form.message} onChange={(e) => update('message', e.target.value)} aria-invalid={!!errors.message} />
        {errors.message && <p className="mt-1 text-sm font-semibold text-accent">{errors.message}</p>}
      </div>
      {/* Honeypot: hidden from people, bots fill it in */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={(e) => update('website', e.target.value)} aria-hidden="true" />
      {status === 'error' && <p className="text-sm font-semibold text-accent sm:col-span-2" role="alert">{serverError}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === 'busy'} className="btn btn-primary">
          <Send className="h-5 w-5" /> {status === 'busy' ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
