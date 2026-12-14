'use client';

import { Check, Heart, RefreshCcw, Ruler, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { QuantityStepper } from '@/components/store/quantity-stepper';
import { useStore } from '@/components/store/store-provider';
import { cn, discountPercent, formatPrice, sortSizes } from '@/lib/format';
import type { Product, SiteSettings } from '@/lib/types';
import { uniqueColors } from './product-card';
import { ProductImage } from './product-image';

export function ProductDetail({ product, settings }: { product: Product; settings: SiteSettings }) {
  const { addToCart, toggleWishlist, isWishlisted, ready, notify } = useStore();
  const colors = uniqueColors(product);
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];

  const [color, setColor] = useState(firstAvailable?.color ?? '');
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [tab, setTab] = useState<'details' | 'care' | 'delivery'>('details');
  const [sizeError, setSizeError] = useState(false);

  const sizes = useMemo(() => sortSizes([...new Set(product.variants.map((v) => v.size))]), [product.variants]);
  const variantFor = (c: string, s: string) => product.variants.find((v) => v.color === c && v.size === s);
  const selected = size ? variantFor(color, size) : undefined;
  const colorHex = colors.find((c) => c.name === color)?.hex ?? '#C9C9CF';
  const unitPrice = selected?.price ?? product.price;
  const off = discountPercent(unitPrice, product.compare_at_price);
  const liked = ready && isWishlisted(product.id);
  const images = product.images.length > 0 ? product.images : [null, null, null];

  const handleAdd = () => {
    if (!selected) {
      setSizeError(true);
      return;
    }
    if (selected.stock <= 0) return;
    addToCart({
      variantId: selected.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: selected.size,
      color: selected.color,
      colorHex: selected.color_hex,
      price: unitPrice,
      image: product.images[0] ?? null,
      art: product.art,
      quantity: qty,
      maxStock: selected.stock,
    });
    notify(`Added ${product.name} to your bag`);
  };

  return (
    <section className="container-wg grid gap-10 py-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden">
          <ProductImage
            src={images[imageIndex]}
            alt={product.name}
            art={product.art}
            color={colorHex}
            priority
            sizes="(min-width:1024px) 50vw, 100vw"
            className="aspect-[4/5] w-full"
          />
          <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
            {off && <span className="tag bg-accent text-white">−{off}%</span>}
            {product.is_new && <span className="tag bg-paper text-ink">New in</span>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setImageIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className={cn('overflow-hidden border-2 transition', i === imageIndex ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100')}
            >
              <ProductImage
                src={img}
                alt=""
                art={product.art}
                color={img ? colorHex : colors[i % Math.max(colors.length, 1)]?.hex ?? colorHex}
                sizes="120px"
                className="aspect-[4/5] w-full"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div>
        {product.category && (
          <Link href={`/shop?category=${product.category.slug}`} className="caps text-ink-soft hover:text-ink">
            {product.category.name}
          </Link>
        )}
        <h1 className="mt-2 text-[1.75rem] sm:text-[2.25rem]">{product.name}</h1>
        <p className="mt-3 text-lg text-ink-soft">{product.short_description}</p>

        <div className="mt-5 flex flex-wrap items-baseline gap-3">
          <span className={cn('text-xl font-medium', Boolean(off) && 'text-accent')}>{formatPrice(unitPrice, settings.currency)}</span>
          {off && <span className="text-lg text-ink-soft line-through">{formatPrice(product.compare_at_price!, settings.currency)}</span>}
          {product.age_group && <span className="tag bg-stone text-ink">{product.age_group}</span>}
        </div>

        {/* Colour */}
        <div className="mt-8">
          <p className="label">
            Colour: <span className="font-normal text-ink-soft">{color}</span>
          </p>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => {
              const any = product.variants.some((v) => v.color === c.name && v.stock > 0);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setColor(c.name);
                    setQty(1);
                  }}
                  title={c.name}
                  aria-label={c.name}
                  aria-pressed={color === c.name}
                  className={cn(
                    'relative h-11 w-11 rounded-full ring-1 ring-black/15 transition',
                    color === c.name && 'ring-2 ring-ink ring-offset-2',
                    !any && 'opacity-40',
                  )}
                  style={{ backgroundColor: c.hex }}
                >
                  {color === c.name && <Check className="absolute inset-0 m-auto h-5 w-5 text-white mix-blend-difference" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Size */}
        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="label">
              Size: <span className="font-normal text-ink-soft">{size ?? 'Choose a size'}</span>
            </p>
            <Link href="/size-guide" className="flex items-center gap-1 text-sm font-semibold underline underline-offset-4">
              <Ruler className="h-4 w-4" /> Size guide
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((s) => {
              const v = variantFor(color, s);
              const out = !v || v.stock <= 0;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={out}
                  onClick={() => {
                    setSize(s);
                    setQty(1);
                    setSizeError(false);
                  }}
                  className={cn(
                    'relative h-12 min-w-14 border px-3 text-[15px] font-semibold transition',
                    size === s ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink',
                    out && 'cursor-not-allowed bg-stone text-ink/30 line-through hover:border-line',
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {sizeError && <p className="mt-2 text-sm font-semibold text-accent" role="alert">Please choose a size first.</p>}
          {selected && selected.stock > 0 && selected.stock <= 5 && (
            <p className="mt-3 text-sm font-semibold text-accent">
              Only {selected.stock} left in this size
            </p>
          )}
        </div>

        {/* Add to cart */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <QuantityStepper value={qty} max={selected?.stock ?? 10} onChange={setQty} />
          <button type="button" onClick={handleAdd} disabled={selected?.stock === 0} className="btn btn-primary h-12 flex-1">
            Add to bag · {formatPrice(unitPrice * qty, settings.currency)}
          </button>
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
                colorHex: colors[0]?.hex ?? colorHex,
              })
            }
            aria-pressed={liked}
            aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
            className={cn('btn btn-light w-12 px-0', liked && 'border-accent text-accent hover:bg-accent hover:text-white')}
          >
            <Heart className={cn('h-5 w-5', liked && 'fill-current')} />
          </button>
        </div>

        <ul className="mt-8 grid gap-3 bg-stone p-5 sm:grid-cols-3">
          <li className="flex items-center gap-2 text-sm font-semibold">
            <Truck className="h-5 w-5 text-brand" /> Cash on delivery
          </li>
          <li className="flex items-center gap-2 text-sm font-semibold">
            <RefreshCcw className="h-5 w-5 text-brand" /> 7-day size exchange
          </li>
          <li className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-5 w-5 text-brand" /> Quality checked
          </li>
        </ul>

        {/* Tabs */}
        <div className="mt-10">
          <div className="flex gap-2 border-b border-line" role="tablist">
            {(
              [
                ['details', 'Details'],
                ['care', 'Fabric & care'],
                ['delivery', 'Delivery'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn('-mb-px min-h-11 border-b-2 px-3 py-3 text-[15px] font-semibold transition', tab === key ? 'border-ink text-ink' : 'border-transparent text-ink-soft hover:text-ink')}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="py-6 leading-relaxed text-ink-soft" role="tabpanel">
            {tab === 'details' && <p className="whitespace-pre-line">{product.description}</p>}
            {tab === 'care' && (
              <dl className="space-y-4">
                {product.fabric && (
                  <div>
                    <dt className="font-semibold text-ink">Fabric</dt>
                    <dd>{product.fabric}</dd>
                  </div>
                )}
                {product.care && (
                  <div>
                    <dt className="font-semibold text-ink">Care</dt>
                    <dd>{product.care}</dd>
                  </div>
                )}
              </dl>
            )}
            {tab === 'delivery' && (
              <p>
                Delivered in 2–5 working days across Pakistan. Delivery costs {formatPrice(settings.shippingFee, settings.currency)}, and is free on orders over{' '}
                {formatPrice(settings.freeShippingOver, settings.currency)}. Wrong size? Exchange it within 7 days — see{' '}
                <Link href="/shipping-returns" className="font-semibold text-ink underline">
                  shipping & returns
                </Link>
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
