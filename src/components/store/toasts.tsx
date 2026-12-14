'use client';

import { Check } from 'lucide-react';
import { useStore } from './store-provider';

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed top-24 left-1/2 z-[70] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="flex animate-pop-in items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
          <Check className="h-4 w-4 text-sun" /> {t.text}
        </div>
      ))}
    </div>
  );
}
