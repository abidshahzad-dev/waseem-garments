'use client';

import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { importDemoContent } from '@/app/admin/actions/setup';

export function DemoImport() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState('');
  return (
    <div className="admin-card mb-6 flex flex-col gap-3 border-amber-300 bg-amber-50 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-bold">Your shop has no products yet</p>
        <p className="text-sm text-ink-soft">Import the demo catalogue (6 categories, 12 products with sizes and colours, 3 blog posts). You can edit or delete them later.</p>
        {msg && <p className="mt-1 text-sm font-bold">{msg}</p>}
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await importDemoContent();
            setMsg(res.ok ? res.message ?? 'Imported' : res.error);
            router.refresh();
          })
        }
        className="admin-btn shrink-0"
      >
        <Sparkles className="h-4 w-4" /> {pending ? 'Importing…' : 'Import demo content'}
      </button>
    </div>
  );
}
