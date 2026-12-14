'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deletePost, savePost } from '@/app/admin/actions/content';
import { Markdown } from '@/components/blog/markdown';
import { cn, slugify } from '@/lib/format';
import type { Post } from '@/lib/types';
import { SingleImageUploader } from './image-uploader';
import { Toggle } from './product-form';

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [cover, setCover] = useState(post?.cover_image ?? '');
  const [author, setAuthor] = useState(post?.author ?? 'Waseem Garments');
  const [tags, setTags] = useState((post?.tags ?? []).join(', '));
  const [published, setPublished] = useState(post?.is_published ?? false);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved('');
    start(async () => {
      const res = await savePost({
        id: post?.id,
        title,
        slug: slug || slugify(title),
        excerpt: excerpt || null,
        content,
        cover_image: cover || null,
        author: author || null,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        is_published: published,
      });
      if (!res.ok) return setError(res.error);
      setSaved('Saved ✓');
      if (!post && res.id) router.replace(`/admin/posts/${res.id}`);
      else router.refresh();
    });
  };

  const remove = () => {
    if (!post || !confirm('Delete this post permanently?')) return;
    start(async () => {
      const res = await deletePost(post.id);
      if (res.ok) router.push('/admin/posts');
      else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/posts" className="inline-flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Blog posts
          </Link>
          <h1 className="mt-1 font-display text-3xl font-bold">{post ? 'Edit post' : 'New post'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm font-bold text-emerald-700">{saved}</span>}
          {post && (
            <button type="button" onClick={remove} className="admin-btn-danger">
              Delete
            </button>
          )}
          <button disabled={pending} className="admin-btn">
            {pending ? 'Saving…' : 'Save post'}
          </button>
        </div>
      </div>
      {error && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="admin-card space-y-4 xl:col-span-2">
          <div>
            <label className="admin-label">Title</label>
            <input className="admin-input text-lg font-bold" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="admin-label">Excerpt (summary shown on cards)</label>
            <textarea rows={2} className="admin-input" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="admin-label mb-0">Content</label>
              <div className="flex rounded-lg border border-line text-xs font-bold">
                <button type="button" onClick={() => setPreview(false)} className={cn('px-3 py-1', !preview && 'bg-ink text-cream')}>
                  Write
                </button>
                <button type="button" onClick={() => setPreview(true)} className={cn('px-3 py-1', preview && 'bg-ink text-cream')}>
                  Preview
                </button>
              </div>
            </div>
            {preview ? (
              <div className="min-h-80 rounded-xl border border-line bg-cream/40 p-5">
                <Markdown content={content} />
              </div>
            ) : (
              <textarea rows={18} className="admin-input font-mono text-[13px] leading-relaxed" value={content} onChange={(e) => setContent(e.target.value)} />
            )}
            <p className="mt-2 text-xs text-ink-soft">
              Formatting: <code>## Heading</code>, <code>### Small heading</code>, <code>- list item</code>, <code>1. numbered</code>, <code>**bold**</code>, <code>*italic*</code>,{' '}
              <code>[link text](https://…)</code>, <code>&gt; quote</code>. Leave an empty line between paragraphs.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <section className="admin-card space-y-4">
            <Toggle label="Published" checked={published} onChange={setPublished} />
            <div>
              <label className="admin-label">URL slug</label>
              <input className="admin-input" placeholder={slugify(title) || 'auto'} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
            </div>
            <div>
              <label className="admin-label">Author</label>
              <input className="admin-input" value={author} onChange={(e) => setAuthor(e.target.value)} />
            </div>
            <div>
              <label className="admin-label">Tags</label>
              <input className="admin-input" placeholder="tips, eid" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </section>
          <section className="admin-card">
            <label className="admin-label">Cover image</label>
            <SingleImageUploader value={cover} onChange={setCover} folder="posts" />
          </section>
        </div>
      </div>
    </form>
  );
}
