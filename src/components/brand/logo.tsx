import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/format';

/**
 * Brand marks, made from the official Waseem Garments logo (maroon crest with the
 * WG monogram over the WASEEM GARMENTS name). Files live in public/brand/:
 *   logo.png / logo-white.png         crest + name (stacked)
 *   wordmark.png / wordmark-white.png name only
 *   crest.png / crest-white.png       crest with the WG monogram only
 *   *-sm.png                          small, compressed copies used on the site
 * The favicon and app icons are src/app/icon.png and src/app/apple-icon.png.
 */

/** The WG crest on its own — dashboard, footer and other small spaces. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Image
      src={inverted ? '/brand/crest-white-sm.png' : '/brand/crest-sm.png'}
      alt=""
      width={240}
      height={167}
      className={cn('h-10 w-auto', className)}
      aria-hidden="true"
    />
  );
}

/** The full logo, linked to the home page. Use `light` on dark backgrounds. */
export function Logo({ className, light = false, variant = 'full' }: { className?: string; light?: boolean; variant?: 'full' | 'wordmark' }) {
  const file = variant === 'full' ? 'logo' : 'wordmark';
  const size = variant === 'full' ? { width: 480, height: 338 } : { width: 480, height: 144 };
  return (
    <Link href="/" className={cn('inline-flex items-center', className)} aria-label="Waseem Garments — home">
      <Image
        src={`/brand/${file}${light ? '-white' : ''}-sm.png`}
        alt="Waseem Garments"
        {...size}
        priority
        className={variant === 'full' ? 'h-[54px] w-auto sm:h-[70px]' : 'h-8 w-auto sm:h-10'}
      />
    </Link>
  );
}
