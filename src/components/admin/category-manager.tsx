'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteCategory, saveCategory } from '@/app/admin/actions/content';
import type { Category } from '@/lib/types';
import { SingleImageUploader } from './image-uploader';

type Draft = { id?: string; name: string; slug: string; description: string; image_url: string; color: string; sort_order: number };
const blank = (order: number): Draft => ({ name: '', slug: '', description: '', image_url: '', color: '#FFD8C2', sort_order: order });

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [pending, start] = useTransition();

  const edit = (c: Category) =>
    setDraft({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? '', image_url: c.image_url ?? '', color: c.color ?? '#FFD8C2', sort_order: c.sort_order });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    start(async () => {
      const res = await saveCategory(draft);
      if (!res.ok) return setError(res.error);
      setDraft(null);
      setError('');
      router.refresh();
    });
  };

  const remove = (c: Category) => {
    if (!confirm(`Delete "${c.name}"? Its products stay, but lose this category.`)) return;
    start(async () => {
      const res = await deleteCategory(c.id);
      if (!res.ok) alert(res.error);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream/60 text-xs font-bold tracking-wider text-ink-soft uppercase">
            <tr>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Products</th>
              <th className="px-5 py-3">Order</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-3 font-bold">
                    <span className="h-6 w-6 rounded-full border border-ink/20" style={{ backgroundColor: c.color ?? '#fff' }} />
                    {c.name}
                  </span>
                </td>
                <td className="px-5 py-3 text-ink-soft">/{c.slug}</td>
                <td className="px-5 py-3">{counts[c.id] ?? 0}</td>
                <td className="px-5 py-3">{c.sort_order}</td>
                <td className="px-5 py-3 text-right">
                  <button type="button" onClick={() => edit(c)} className="rounded-lg p-2 hover:bg-cream" aria-label={`Edit ${c.name}`}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => remove(c)} className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${c.name}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-ink-soft">
                  No categories yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div>
        {draft ? (
          <form onSubmit={save} className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">{draft.id ? 'Edit category' : 'New category'}</h2>
            <div>
              <label className="admin-label">Name</label>
              <input className="admin-input" required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Slug (used in links)</label>
              <input className="admin-input" placeholder="auto" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <textarea rows={2} className="admin-input" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="admin-label">Colour</label>
                <input type="color" className="h-10 w-full rounded-lg border border-line" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} />
              </div>
              <div>
                <label className="admin-label">Sort order</label>
                <input type="number" min={0} className="admin-input" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) || 0 })} />
              </div>
            </div>
            <div>
              <label className="admin-label">Image (optional)</label>
              <SingleImageUploader value={draft.image_url} onChange={(url) => setDraft({ ...draft, image_url: url })} folder="categories" />
            </div>
            {error && <p className="text-sm font-bold text-red-700">{error}</p>}
            <div className="flex gap-2">
              <button disabled={pending} className="admin-btn flex-1">
                {pending ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => setDraft(null)} className="admin-btn-light">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button type="button" onClick={() => setDraft(blank(categories.length + 1))} className="admin-btn w-full">
            <Plus className="h-4 w-4" /> New category
          </button>
        )}
      </div>
    </div>
  );
}
