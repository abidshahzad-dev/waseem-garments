import type { Metadata } from 'next';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { TeamManager } from '@/components/admin/team-manager';
import { requireAdmin } from '@/lib/admin';

export const metadata: Metadata = { title: 'Team' };

export default async function TeamPage() {
  const { supabase, user } = await requireAdmin();
  const { data } = await supabase.from('admins').select('user_id, email, created_at').order('created_at');
  return (
    <>
      <AdminPageHeader title="Team" text="People who can sign in to this dashboard. Every admin can change everything." />
      <TeamManager admins={data ?? []} currentUserId={user.id} />
    </>
  );
}
