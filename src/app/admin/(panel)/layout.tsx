import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { signOut } from '@/app/admin/actions/auth';
import { getAdmin } from '@/lib/admin';

export const metadata: Metadata = {
  title: { default: 'Dashboard', template: '%s | WG Admin' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getAdmin();
  const { supabase, user, isAdmin } = ctx;
  const demo = 'demo' in ctx && ctx.demo;
  if (!supabase || !user) redirect('/admin/login');

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="card max-w-md p-8 text-center">
          <p className="font-display text-2xl font-bold">No admin access</p>
          <p className="mt-3 text-ink-soft">
            You are signed in as <strong>{user.email}</strong>, but this account is not an admin. Ask the owner to add you from Dashboard → Team, or run{' '}
            <code>supabase/make-admin.sql</code>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <form action={signOut}>
              <button className="btn btn-ink btn-sm">Sign out</button>
            </form>
            <Link href="/" className="btn btn-light btn-sm">
              Go to shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [{ count: pending }, { count: unread }] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
  ]);

  return (
    <AdminShell email={user.email ?? ''} badges={{ orders: pending ?? 0, messages: unread ?? 0 }} signOut={signOut}>
      {demo && (
        <p className="mb-6 rounded-xl bg-sun/40 px-4 py-3 text-sm font-semibold">
          Demo dashboard: sample data only. Saving is switched off until Supabase is connected.
        </p>
      )}
      {children}
    </AdminShell>
  );
}
