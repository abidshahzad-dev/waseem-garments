import type { Metadata } from 'next';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { MessageList } from '@/components/admin/message-list';
import { requireAdmin } from '@/lib/admin';
import type { Message } from '@/lib/types';

export const metadata: Metadata = { title: 'Messages' };

export default async function MessagesPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: subs }] = await Promise.all([
    supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('subscribers').select('email, created_at').order('created_at', { ascending: false }),
  ]);
  return (
    <>
      <AdminPageHeader title="Messages" text="Contact form messages and newsletter sign-ups." />
      <MessageList messages={(data ?? []) as Message[]} subscribers={subs ?? []} />
    </>
  );
}
