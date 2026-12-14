'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/format';

export function QuantityStepper({ value, max, onChange, small = false }: { value: number; max: number; onChange: (value: number) => void; small?: boolean }) {
  const btn = cn('flex items-center justify-center transition hover:bg-stone disabled:opacity-30', small ? 'h-9 w-9' : 'h-11 w-11');
  return (
    <div className={cn('inline-flex items-center border border-line bg-paper', small ? 'h-10' : 'h-12')}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="h-4 w-4" />
      </button>
      <span className={cn('min-w-8 text-center font-semibold tabular-nums', small ? 'text-sm' : 'text-base')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
