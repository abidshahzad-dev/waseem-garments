import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostForm } from '@/components/admin/post-form';
import { requireAdmin } from '@/lib/admin';
import type { Post } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit post' };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data } = await supabase.from('posts').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return <PostForm post={data as Post} />;
}
