import type { Metadata } from 'next';
import { PostForm } from '@/components/admin/post-form';
import { requireAdmin } from '@/lib/admin';

export const metadata: Metadata = { title: 'New post' };

export default async function NewPostPage() {
  await requireAdmin();
  return <PostForm />;
}
