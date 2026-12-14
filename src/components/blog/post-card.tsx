import Image from 'next/image';
import Link from 'next/link';
import { GarmentArt } from '@/components/brand/garment-art';
import { cn, formatDate } from '@/lib/format';
import type { GarmentArt as Art, Post } from '@/lib/types';

const COVERS: { bg: string; art: Art; color: string }[] = [
  { bg: '#ECE4D8', art: 'set', color: '#C9A27E' },
  { bg: '#1A1A1A', art: 'coat', color: '#B88A5A' },
  { bg: '#7A1F3D', art: 'kurta', color: '#F3E6D8' },
  { bg: '#F2F2F0', art: 'frock', color: '#F4A6B8' },
  { bg: '#DDE3E8', art: 'shirt', color: '#FFFFFF' },
];

export function PostCover({ post, index = 0, className = '', sizes = '(min-width:768px) 33vw, 100vw' }: { post: Post; index?: number; className?: string; sizes?: string }) {
  const cover = COVERS[index % COVERS.length];
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ backgroundColor: cover.bg }}>
      {post.cover_image ? (
        <Image src={post.cover_image} alt={post.title} fill sizes={sizes} className="object-cover" />
      ) : (
        <GarmentArt art={cover.art} color={cover.color} className="absolute top-[10%] left-1/2 h-[80%] w-[46%] -translate-x-1/2" />
      )}
    </div>
  );
}

export function PostCard({ post, index = 0 }: { post: Post; index?: number }) {
  return (
    <article className="group">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="overflow-hidden">
          <PostCover post={post} index={index} className="aspect-[4/3] w-full transition duration-700 group-hover:scale-[1.03]" />
        </div>
        <div className="mt-4">
          <p className="text-sm text-ink-soft">
            {post.tags[0] && <span className="font-semibold text-ink">{post.tags[0]}</span>}
            {post.tags[0] && ' · '}
            <time dateTime={post.published_at ?? post.created_at}>{formatDate(post.published_at ?? post.created_at)}</time>
          </p>
          <h3 className="mt-2 text-xl leading-tight group-hover:underline group-hover:underline-offset-4 sm:text-2xl">{post.title}</h3>
          {post.excerpt && <p className="mt-2 line-clamp-2 text-ink-soft">{post.excerpt}</p>}
        </div>
      </Link>
    </article>
  );
}
