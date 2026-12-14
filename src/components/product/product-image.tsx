import Image from 'next/image';
import { GarmentArt } from '@/components/brand/garment-art';
import { cn } from '@/lib/format';
import type { GarmentArt as Art } from '@/lib/types';

/** Very light tint of a hex colour, used as the studio backdrop behind a sketch. */
export function tint(hex: string, amount = 0.84): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#F2F2F0';
  const n = parseInt(clean, 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix((n >> 16) & 255)} ${mix((n >> 8) & 255)} ${mix(n & 255)})`;
}

export function ProductImage({
  src,
  alt,
  art,
  color,
  className,
  sizes = '(min-width: 1024px) 25vw, 50vw',
  priority = false,
}: {
  src: string | null | undefined;
  alt: string;
  art: Art;
  color: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ backgroundColor: src ? '#F2F2F0' : tint(color) }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <>
          <div className="bg-weave absolute inset-0" />
          <GarmentArt art={art} color={color} className="absolute inset-x-[14%] top-[9%] h-[82%] w-[72%]" />
          <span className="sr-only">{alt}</span>
        </>
      )}
    </div>
  );
}
