import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LogoMark } from '@/components/brand/logo';
import { DemoLoginForm } from '@/components/admin/demo-login-form';
import { LoginForm } from '@/components/admin/login-form';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '@/lib/demo-admin';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false } };

export default function AdminLoginPage() {
  const configured = isSupabaseConfigured();
  return (
    <div className="bg-dots flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="card w-full max-w-md p-8 sm:p-10">
        <div className="flex items-center gap-3">
          <LogoMark />
          <div>
            <p className="font-display text-xl font-bold">Waseem Garments</p>
            <p className="text-sm text-ink-soft">Admin dashboard</p>
          </div>
        </div>
        {configured ? (
          <Suspense>
            <LoginForm />
          </Suspense>
        ) : (
          <DemoLoginForm email={DEMO_ADMIN_EMAIL} password={DEMO_ADMIN_PASSWORD} />
        )}
      </div>
    </div>
  );
}
