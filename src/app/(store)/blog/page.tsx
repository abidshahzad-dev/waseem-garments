import type { Metadata } from 'next';
import { PageHero } from '@/components/brand/decor';
import { PostCard } from '@/components/blog/post-card';
import { getPosts } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Journal — styling notes & fit guides',
  alternates: { canonical: '/blog' },
  description: 'Size tips, care guides and festive outfit ideas from the Waseem Garments team.',
};
export const revalidate = 60;

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero eyebrow="Styling notes &amp; fit guides" title="The journal" text="What to wear when, how to style it and how to make it last — from the Waseem Garments team." tone="stone" />
      <div className="container-wg py-14">
        {posts.length === 0 ? (
          <p className="py-16 text-center text-lg text-ink-soft">New stories are on their way. Check back soon!</p>
        ) : (
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
