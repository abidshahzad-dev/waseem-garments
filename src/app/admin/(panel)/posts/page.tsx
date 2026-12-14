import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/admin-shell';
import { StatusBadge } from '@/components/admin/status-badge';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';
import type { Post } from '@/lib/types';

export const metadata: Metadata = { title: 'Blog posts' };

export default async function PostsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
  const posts = (data ?? []) as Post[];
  return (
    <>
      <AdminPageHeader
        title="Blog posts"
        text="Stories shown in the Journal and on the home page."
        action={
          <Link href="/admin/posts/new" className="admin-btn">
            <Plus className="h-4 w-4" /> New post
          </Link>
        }
      />
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Published</th>
              <th className="px-5 py-3">Tags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {posts.map((p) => (
              <tr key={p.id} className="hover:bg-cream/40">
                <td className="px-5 py-3 font-bold">
                  <Link href={`/admin/posts/${p.id}`} className="hover:underline">
                    {p.title}
                  </Link>
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={p.is_published ? 'published' : 'draft'} />
                </td>
                <td className="px-5 py-3 text-ink-soft">{formatDate(p.published_at) || '—'}</td>
                <td className="px-5 py-3 text-ink-soft">{p.tags.join(', ')}</td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-ink-soft">
                  No posts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
