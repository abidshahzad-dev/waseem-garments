'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/components/store/store-provider';
import { cn, discountPercent, formatPrice, sortSizes } from '@/lib/format';
import type { Product } from '@/lib/types';
import { ProductImage } from './product-image';

export function uniqueColors(product: Product) {
  const seen = new Map<string, string>();
  for (const v of product.variants) if (!seen.has(v.color)) seen.set(v.color, v.color_hex);
  return [...seen.entries()].map(([name, hex]) => ({ name, hex }));
}

const DEPT_LABEL: Record<string, string> = { women: 'Women', men: 'Men', unisex: 'Unisex', girls: 'Girls', boys: 'Boys', baby: 'Baby' };

export function ProductCard({ product, currency = 'Rs', priority = false }: { product: Product; currency?: string; index?: number; priority?: boolean }) {
  const { toggleWishlist, isWishlisted, ready } = useStore();
  const colors = uniqueColors(product);
  const mainColor = colors[0]?.hex ?? '#C9C9CF';
  const off = discountPercent(product.price, product.compare_at_price);
  const sizesInStock = sortSizes([...new Set(product.variants.filter((v) => v.stock > 0).map((v) => v.size))]);
  const inStock = sizesInStock.length > 0;
  const liked = ready && isWishlisted(product.id);

  return (
    <article className="group relative min-w-0">
      <Link href={`/product/${product.slug}`} className="block" aria-label={`${product.name}, ${formatPrice(product.price, currency)}`}>
        <div className="relative overflow-hidden">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            art={product.art}
            color={mainColor}
            priority={priority}
            className="aspect-[3/4] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {product.images[1] && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <ProductImage src={product.images[1]} alt="" art={product.art} color={mainColor} className="h-full w-full" />
            </div>
          )}
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            {off && <span className="tag bg-accent text-white">−{off}%</span>}
            {product.is_new && <span className="tag bg-paper text-ink">New</span>}
            {!inStock && <span className="tag bg-ink text-white">Sold out</span>}
          </div>
          {inStock && (
            <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 bg-paper/95 px-3 py-2.5 text-[13px] opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
              <span className="font-semibold">In stock:</span> <span className="text-ink-soft">{sizesInStock.join(' · ')}</span>
            </div>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() =>
          toggleWishlist({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0] ?? null,
            art: product.art,
            colorHex: mainColor,
          })
        }
        aria-pressed={liked}
        aria-label={liked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-2 right-2 z-10 flex h-10 w-10 items-center justify-center transition hover:scale-110"
      >
        <Heart strokeWidth={1.5} className={cn('h-5 w-5', liked && 'fill-accent text-accent')} />
      </button>

      <div className="mt-3.5">
        <p className="caps text-[11px] text-ink-soft">
          {DEPT_LABEL[product.department]}
          {product.category ? ` · ${product.category.name}` : ''}
        </p>
        <h3 className="mt-1.5 font-sans text-[15px] leading-snug font-normal tracking-normal">
          <Link href={`/product/${product.slug}`} className="hover:underline hover:underline-offset-4" style={{ fontStretch: '100%' }}>
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="flex items-baseline gap-2 text-[15px]">
            <span className={cn('font-medium', Boolean(off) && 'text-accent')}>{formatPrice(product.price, currency)}</span>
            {off && <span className="text-sm text-ink-soft line-through">{formatPrice(product.compare_at_price!, currency)}</span>}
          </p>
          <div className="flex items-center gap-1" aria-label={`${colors.length} colours`}>
            {colors.slice(0, 4).map((c) => (
              <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} />
            ))}
            {colors.length > 4 && <span className="text-xs text-ink-soft">+{colors.length - 4}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
