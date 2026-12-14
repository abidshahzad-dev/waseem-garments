import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionHeading } from '@/components/brand/decor';
import { Markdown } from '@/components/blog/markdown';
import { PostCard, PostCover } from '@/components/blog/post-card';
import { ProductCard } from '@/components/product/product-card';
import { getPostBySlug, getPosts, getProducts, getSettings } from '@/lib/catalog';
import { formatDate } from '@/lib/format';
import { articleJsonLd, breadcrumbJsonLd, JsonLd } from '@/lib/seo';

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Post not found', robots: { index: false } };
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', url: `/blog/${post.slug}`, publishedTime: post.published_at ?? post.created_at, ...(post.cover_image ? { images: [post.cover_image] } : {}) },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const [post, posts, products, settings] = await Promise.all([getPostBySlug(slug), getPosts(), getProducts(), getSettings()]);
  if (!post) notFound();

  const index = posts.findIndex((p) => p.id === post.id);
  const more = posts.filter((p) => p.id !== post.id).slice(0, 3);
  const picks = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <article>
      <JsonLd
        data={[
          articleJsonLd(post),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Journal', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <header className="container-wg max-w-4xl pt-10 text-center">
        <Link href="/blog" className="caps inline-flex items-center gap-2 text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All stories
        </Link>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {post.tags.map((t) => (
            <span key={t} className="tag bg-stone text-ink">
              {t}
            </span>
          ))}
        </div>
        <h1 className="mt-5 text-[2.2rem] leading-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-ink-soft">
          By {post.author ?? 'Waseem Garments'} · {formatDate(post.published_at ?? post.created_at)}
        </p>
      </header>

      <div className="container-wg mt-10 max-w-5xl">
        <div className="overflow-hidden">
          <PostCover post={post} index={Math.max(index, 0)} className="aspect-[2/1] w-full" sizes="(min-width:1024px) 1024px, 100vw" />
        </div>
      </div>

      <div className="container-wg mt-12 max-w-3xl">
        {post.excerpt && <p className="font-display text-[1.4rem] leading-snug text-ink">{post.excerpt}</p>}
        <Markdown content={post.content} />
      </div>

      {picks.length > 0 && (
        <section className="container-wg pt-20">
          <SectionHeading title="Shop the story" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {picks.map((p, i) => (
              <ProductCard key={p.id} product={p} currency={settings.currency} index={i} />
            ))}
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="container-wg pt-20">
          <SectionHeading title="More from the journal" />
          <div className="grid gap-8 md:grid-cols-3">
            {more.map((p, i) => (
              <PostCard key={p.id} post={p} index={i + 1} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
