'use client';

import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { deleteProduct, setProductActive } from '@/app/admin/actions/products';

export function ProductRowActions({ id, slug, active }: { id: string; slug: string; active: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) alert(res.error);
      router.refresh();
    });

  return (
    <div className={`flex justify-end gap-1 ${pending ? 'opacity-50' : ''}`}>
      <Link href={`/admin/products/${id}`} className="rounded-lg p-2 hover:bg-cream" title="Edit">
        <Pencil className="h-4 w-4" />
      </Link>
      <a href={`/product/${slug}`} target="_blank" rel="noreferrer" className="rounded-lg p-2 hover:bg-cream" title="View in shop">
        <Eye className="h-4 w-4" />
      </a>
      <button type="button" className="rounded-lg p-2 hover:bg-cream" title={active ? 'Hide from shop' : 'Show in shop'} onClick={() => run(() => setProductActive(id, !active))}>
        {active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-emerald-700" />}
      </button>
      <button
        type="button"
        className="rounded-lg p-2 text-red-700 hover:bg-red-50"
        title="Delete"
        onClick={() => confirm('Delete this product and all its variants? Past orders keep their details.') && run(() => deleteProduct(id))}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
