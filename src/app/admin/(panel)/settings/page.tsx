import type { Metadata } from 'next';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { DemoImport } from '@/components/admin/demo-import';
import { SettingsForm } from '@/components/admin/settings-form';
import { requireAdmin } from '@/lib/admin';
import { mergeSettings } from '@/lib/settings';
import type { SiteSettings } from '@/lib/types';

export const metadata: Metadata = { title: 'Site settings' };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, { count }] = await Promise.all([
    supabase.from('site_settings').select('data').eq('id', 1).maybeSingle(),
    supabase.from('products').select('id', { count: 'exact', head: true }),
  ]);
  const settings = mergeSettings((data?.data as Partial<SiteSettings>) ?? null);
  return (
    <>
      <AdminPageHeader title="Site settings" text="Home page text, contact details, delivery charges and payment info." />
      {(count ?? 0) === 0 && <DemoImport />}
      <SettingsForm settings={settings} />
    </>
  );
}
