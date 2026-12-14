'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { ProductCard } from '@/components/product/product-card';
import { cn } from '@/lib/format';
import type { Product } from '@/lib/types';

/** A titled, horizontally scrolling row of products with optional tabs (e.g. Women / Men / Kids). */
export function ProductRail({
  title,
  text,
  tabs,
  currency,
}: {
  title: string;
  text?: string;
  tabs: { label: string; href: string; products: Product[] }[];
  currency: string;
}) {
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const tab = tabs[active];
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: 'smooth' });

  // Nothing to show yet (e.g. a new shop before any products are added).
  if (!tab || tab.products.length === 0) return null;

  return (
    <section className="container-wg py-14 sm:py-20">
      <div className="mb-8 flex flex-col items-center text-center">
        <h2 className="text-[1.75rem] sm:text-4xl">{title}</h2>
        {text && <p className="mt-3 max-w-xl text-ink-soft">{text}</p>}
        {tabs.length > 1 && (
          <div className="mt-6 flex gap-6" role="tablist">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => {
                  setActive(i);
                  scroller.current?.scrollTo({ left: 0 });
                }}
                className={cn('caps min-h-11 border-b pb-1 transition', i === active ? 'border-ink text-ink' : 'border-transparent text-ink-soft hover:text-ink')}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <div ref={scroller} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:mx-0 sm:gap-5 sm:px-0" role="tabpanel">
          {tab.products.map((p) => (
            <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
              <ProductCard product={p} currency={currency} />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => scroll(-1)} className="absolute top-[38%] -left-3 hidden h-11 w-11 items-center justify-center border border-line bg-paper transition hover:border-ink lg:flex" aria-label="Scroll left">
          <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <button type="button" onClick={() => scroll(1)} className="absolute top-[38%] -right-3 hidden h-11 w-11 items-center justify-center border border-line bg-paper transition hover:border-ink lg:flex" aria-label="Scroll right">
          <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-10 text-center">
        <Link href={tab.href} className="btn btn-light">
          View all
        </Link>
      </div>
    </section>
  );
}
