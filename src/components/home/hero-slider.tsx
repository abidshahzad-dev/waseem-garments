'use client';

import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { GarmentArt } from '@/components/brand/garment-art';
import { cn } from '@/lib/format';
import type { GarmentArt as Art } from '@/lib/types';

export interface Slide {
  image: string;
  title: string;
  text: string;
  button: string;
  link: string;
}

/** Shown when a slide has no photo yet: a styled panel of garment sketches. */
const FALLBACKS: { bg: string; dark: boolean; pieces: { art: Art; color: string }[] }[] = [
  { bg: '#1B1B1D', dark: true, pieces: [{ art: 'sweater', color: '#D9CDBB' }, { art: 'coat', color: '#B08458' }, { art: 'hoodie', color: '#6F737A' }] },
  { bg: '#6E1A36', dark: true, pieces: [{ art: 'frock', color: '#E7C46C' }, { art: 'kurta', color: '#F3E6D8' }, { art: 'kurta', color: '#C9A15A' }] },
  { bg: '#E9E1D5', dark: false, pieces: [{ art: 'dress', color: '#9DB59A' }, { art: 'set', color: '#F4F0E8' }, { art: 'trousers', color: '#C4A484' }] },
];

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const count = slides.length;

  const go = useCallback((n: number) => setIndex((n + count) % count), [count]);

  useEffect(() => {
    if (!playing || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => go(index + 1), 6500);
    return () => window.clearTimeout(t);
  }, [index, playing, count, go]);

  if (count === 0) return null;

  return (
    <section className="relative h-[78vh] max-h-[860px] min-h-[520px] overflow-hidden bg-ink" aria-roledescription="carousel" aria-label="Featured collections">
      {slides.map((s, i) => {
        const fb = FALLBACKS[i % FALLBACKS.length];
        const dark = s.image ? true : fb.dark;
        return (
          <div
            key={i}
            className={cn('absolute inset-0 transition-opacity duration-1000', i === index ? 'opacity-100' : 'pointer-events-none opacity-0')}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
          >
            {s.image ? (
              <>
                <Image src={s.image} alt="" fill priority={i === 0} sizes="100vw" className={cn('object-cover', i === index && 'animate-ken-burns')} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/20" />
              </>
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: fb.bg }}>
                <div className={cn('absolute inset-0', fb.dark ? 'bg-weave-light' : 'bg-weave')} />
                <div className={cn('absolute inset-x-0 top-[6%] bottom-[30%] flex items-end justify-center gap-[2vw] sm:bottom-[24%]', i === index && 'animate-pop-in')}>
                  {fb.pieces.map((p, k) => (
                    <GarmentArt key={k} art={p.art} color={p.color} className={cn('h-full w-auto', k === 1 ? 'max-w-[36vw]' : 'hidden max-w-[26vw] scale-[0.82] sm:block')} />
                  ))}
                </div>
              </div>
            )}

            <div className={cn('absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-16 text-center sm:pb-20', dark ? 'text-white' : 'text-ink')}>
              <h2 className={cn('display text-[2.6rem] sm:text-6xl lg:text-7xl', dark ? 'text-white' : 'text-ink')}>{s.title}</h2>
              {s.text && <p className={cn('mt-4 max-w-xl text-[15px] sm:text-base', dark ? 'text-white/85' : 'text-ink/75')}>{s.text}</p>}
              {s.button && s.link && (
                <Link href={s.link} tabIndex={i === index ? 0 : -1} className={cn('btn mt-7', dark ? 'btn-white' : 'btn-primary')}>
                  {s.button}
                </Link>
              )}
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} className="absolute top-1/2 left-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/85 text-ink transition hover:bg-white sm:flex" aria-label="Previous slide">
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button type="button" onClick={() => go(index + 1)} className="absolute top-1/2 right-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/85 text-ink transition hover:bg-white sm:flex" aria-label="Next slide">
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-1">
            {slides.map((_, i) => (
              <button key={i} type="button" onClick={() => go(i)} className="flex h-8 w-8 items-center justify-center" aria-label={`Show slide ${i + 1}`} aria-current={i === index}>
                <span className={cn('block h-[3px] transition-all', i === index ? 'w-7 bg-white' : 'w-3.5 bg-white/50')} style={{ mixBlendMode: 'difference' }} />
              </button>
            ))}
            <button type="button" onClick={() => setPlaying((p) => !p)} className="ml-1 flex h-8 w-8 items-center justify-center text-white mix-blend-difference" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
