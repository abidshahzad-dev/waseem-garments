/**
 * Image loader for next/image (set in next.config.ts).
 * - Unsplash placeholder photos are resized by Unsplash's own CDN (fast, WebP/AVIF).
 * - Your own uploads (Supabase Storage) and local files are served as uploaded,
 *   so upload web-sized photos (about 1600 px on the long side, under 500 KB).
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('https://images.unsplash.com/')) {
    const url = new URL(src);
    url.searchParams.set('auto', 'format');
    url.searchParams.set('fit', 'crop');
    url.searchParams.set('w', String(width));
    url.searchParams.set('q', String(quality ?? 75));
    return url.toString();
  }
  // next/image requires the width to appear in the URL; harmless for static files.
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
