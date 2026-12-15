'use client';

import { ArrowLeft, Plus, Trash2, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveProduct, type ProductInput } from '@/app/admin/actions/products';
import { GarmentArt } from '@/components/brand/garment-art';
import { cn, slugify } from '@/lib/format';
import { DEPARTMENTS, GARMENT_ARTS, SEASONS, type Category, type GarmentArt as Art, type Product } from '@/lib/types';
import { isOpenDepartment } from '@/lib/store-config';
import type { SizePreset } from '@/lib/sizes';
import { ImagesUploader } from './image-uploader';

type VariantRow = { id?: string; size: string; color: string; color_hex: string; sku: string; price: string; stock: string; original_stock?: number };

const ARTS = GARMENT_ARTS;
export function ProductForm({ product, categories, sizePresets }: { product?: Product; categories: Category[]; sizePresets: SizePreset[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  // After a save the page reloads the form (fresh ids and stock); ?saved shows the confirmation.
  const [saved, setSaved] = useState(useSearchParams().has('saved') ? 'Saved ✓' : '');

  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '');
  const [department, setDepartment] = useState<Product['department']>(product?.department ?? 'boys');
  const [season, setSeason] = useState<Product['season']>(product?.season ?? 'all');
  const [ageGroup, setAgeGroup] = useState(product?.age_group ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [compareAt, setCompareAt] = useState(product?.compare_at_price ? String(product.compare_at_price) : '');
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [fabric, setFabric] = useState(product?.fabric ?? '');
  const [care, setCare] = useState(product?.care ?? '');
  const [tags, setTags] = useState((product?.tags ?? []).join(', '));
  const [art, setArt] = useState<Art>(product?.art ?? 'tee');
  const [featured, setFeatured] = useState(product?.is_featured ?? false);
  const [isNew, setIsNew] = useState(product?.is_new ?? true);
  const [active, setActive] = useState(product?.is_active ?? true);
  const [variants, setVariants] = useState<VariantRow[]>(
    (product?.variants ?? []).map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      color_hex: v.color_hex,
      sku: v.sku ?? '',
      price: v.price === null ? '' : String(v.price),
      stock: String(v.stock),
      original_stock: v.stock,
    })),
  );

  // Variant generator
  const [genColors, setGenColors] = useState('Pink:#FFB5C8, Sky Blue:#8EC5FF');
  const [genSizes, setGenSizes] = useState(sizePresets[0]?.sizes.join(', ') ?? '');
  const [genStock, setGenStock] = useState('10');

  const generate = () => {
    const colors = genColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((c) => {
        const [colorName, hex] = c.split(':').map((s) => s.trim());
        return { name: colorName, hex: /^#[0-9a-fA-F]{6}$/.test(hex ?? '') ? hex : '#CCCCCC' };
      });
    const sizes = genSizes.split(',').map((s) => s.trim()).filter(Boolean);
    const next = [...variants];
    for (const c of colors) {
      for (const s of sizes) {
        if (next.some((v) => v.color.toLowerCase() === c.name.toLowerCase() && v.size.toLowerCase() === s.toLowerCase())) continue;
        next.push({ size: s, color: c.name, color_hex: c.hex, sku: '', price: '', stock: genStock || '0' });
      }
    }
    setVariants(next);
  };

  const updateVariant = (i: number, patch: Partial<VariantRow>) => setVariants((vs) => vs.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved('');
    const toNum = (s: string) => (s.trim() === '' ? null : Number(s));
    const payload: ProductInput = {
      id: product?.id,
      name,
      slug: slug || slugify(name),
      short_description: shortDescription || null,
      description: description || null,
      category_id: categoryId || null,
      department,
      season,
      age_group: ageGroup || null,
      price: Number(price),
      compare_at_price: toNum(compareAt),
      images,
      fabric: fabric || null,
      care: care || null,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      art,
      is_featured: featured,
      is_new: isNew,
      is_active: active,
      variants: variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        color_hex: v.color_hex,
        sku: v.sku || null,
        price: toNum(v.price),
        stock: Number(v.stock) || 0,
        original_stock: v.original_stock ?? null,
      })),
    };
    if (!Number.isFinite(payload.price) || price.trim() === '') return setError('Enter a valid price');
    start(async () => {
      const res = await saveProduct(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSaved('Saved ✓');
      router.replace(`/admin/products/${res.id ?? product?.id}?saved=1`);
      router.refresh();
    });
  };

  const totalStock = variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);

  return (
    <form onSubmit={submit}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Products
          </Link>
          <h1 className="mt-1 font-display text-3xl font-bold">{product ? 'Edit product' : 'New product'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm font-bold text-emerald-700">{saved}</span>}
          {product && (
            <a href={`/product/${product.slug}`} target="_blank" rel="noreferrer" className="admin-btn-light">
              View in shop
            </a>
          )}
          <button disabled={pending} className="admin-btn">
            {pending ? 'Saving…' : 'Save product'}
          </button>
        </div>
      </div>
      {error && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">Basic details</h2>
            <div>
              <label className="admin-label">Name</label>
              <input className="admin-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="admin-label">URL slug</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink-soft">/product/</span>
                <input className="admin-input" value={slug} placeholder={slugify(name) || 'auto-from-name'} onChange={(e) => setSlug(slugify(e.target.value))} />
              </div>
            </div>
            <div>
              <label className="admin-label">Short description (shown under the title)</label>
              <input className="admin-input" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
            </div>
            <div>
              <label className="admin-label">Full description</label>
              <textarea rows={5} className="admin-input" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </section>

          <section className="admin-card">
            <h2 className="mb-4 font-display text-lg font-bold">Photos</h2>
            <ImagesUploader value={images} onChange={setImages} folder="products" />
            <div className="mt-5">
              <label className="admin-label">Illustration when there is no photo</label>
              <div className="flex flex-wrap gap-2">
                {ARTS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setArt(a)}
                    title={a}
                    className={cn('h-14 w-14 rounded-xl border-2 bg-cream p-1 transition', art === a ? 'border-ink' : 'border-transparent hover:border-line')}
                  >
                    <GarmentArt art={a} color={variants[0]?.color_hex ?? '#FFC94A'} className="h-full w-full" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Sizes, colours & stock</h2>
              <span className="text-sm text-ink-soft">
                {variants.length} variants · {totalStock} in stock
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-line bg-cream/50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Wand2 className="h-4 w-4" /> Quick generate (adds every colour × size)
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-[2fr_2fr_1fr_auto] md:items-end">
                <div>
                  <label className="admin-label">Colours (Name:#hex, …)</label>
                  <input className="admin-input" value={genColors} onChange={(e) => setGenColors(e.target.value)} />
                </div>
                <div>
                  <label className="admin-label">Sizes (comma separated)</label>
                  <input className="admin-input" value={genSizes} onChange={(e) => setGenSizes(e.target.value)} />
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    {sizePresets.map((p) => (
                      <button key={p.label} type="button" onClick={() => setGenSizes(p.sizes.join(', '))} className="text-xs font-bold text-brand underline" title={p.sizes.join(', ')}>
                        {p.label}
                      </button>
                    ))}
                    <Link href="/admin/settings#sizes" className="text-xs text-ink-soft underline">
                      Edit size options
                    </Link>
                  </div>
                </div>
                <div>
                  <label className="admin-label">Stock each</label>
                  <input type="number" min={0} className="admin-input" value={genStock} onChange={(e) => setGenStock(e.target.value)} />
                </div>
                <button type="button" onClick={generate} className="admin-btn-light">
                  Generate
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs font-bold tracking-wider text-ink-soft uppercase">
                  <tr>
                    <th className="py-2 pr-2">Colour</th>
                    <th className="py-2 pr-2">Swatch</th>
                    <th className="py-2 pr-2">Size</th>
                    <th className="py-2 pr-2">SKU</th>
                    <th className="py-2 pr-2">Price override</th>
                    <th className="py-2 pr-2">Stock</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v, i) => (
                    <tr key={v.id ?? `new-${i}`} className="border-t border-line">
                      <td className="py-2 pr-2">
                        <input className="admin-input" value={v.color} onChange={(e) => updateVariant(i, { color: e.target.value })} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="color" className="h-10 w-14 cursor-pointer rounded-lg border border-line" value={v.color_hex} onChange={(e) => updateVariant(i, { color_hex: e.target.value.toUpperCase() })} />
                      </td>
                      <td className="py-2 pr-2">
                        <input className="admin-input w-36" list="size-options" placeholder="e.g. S (4-5Y)" value={v.size} onChange={(e) => updateVariant(i, { size: e.target.value })} />
                      </td>
                      <td className="py-2 pr-2">
                        <input className="admin-input w-32" value={v.sku} onChange={(e) => updateVariant(i, { sku: e.target.value })} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" min={0} className="admin-input w-28" placeholder="Same" value={v.price} onChange={(e) => updateVariant(i, { price: e.target.value })} />
                      </td>
                      <td className="py-2 pr-2">
                        <input
                          type="number"
                          min={0}
                          className={cn('admin-input w-24', Number(v.stock) === 0 && 'border-red-300 bg-red-50')}
                          value={v.stock}
                          onChange={(e) => updateVariant(i, { stock: e.target.value })}
                        />
                      </td>
                      <td className="py-2 text-right">
                        <button type="button" onClick={() => setVariants((vs) => vs.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label="Remove variant">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <datalist id="size-options">
                {[...new Set(sizePresets.flatMap((p) => p.sizes))].map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <button
              type="button"
              onClick={() => setVariants((vs) => [...vs, { size: '', color: vs[vs.length - 1]?.color ?? '', color_hex: vs[vs.length - 1]?.color_hex ?? '#CCCCCC', sku: '', price: '', stock: '0' }])}
              className="admin-btn-light mt-3"
            >
              <Plus className="h-4 w-4" /> Add variant
            </button>
          </section>
        </div>

        <div className="space-y-6">
          <section className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">Visibility</h2>
            <Toggle label="Show in shop" checked={active} onChange={setActive} />
            <Toggle label="Featured on home page" checked={featured} onChange={setFeatured} />
            <Toggle label="Mark as New" checked={isNew} onChange={setIsNew} />
          </section>

          <section className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">Pricing (Rs)</h2>
            <div>
              <label className="admin-label">Price</label>
              <input type="number" min={0} step="1" className="admin-input" value={price} onChange={(e) => setPrice(e.target.value)} required />
            </div>
            <div>
              <label className="admin-label">Compare-at price (shows a sale badge)</label>
              <input type="number" min={0} step="1" className="admin-input" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} />
            </div>
          </section>

          <section className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">Organise</h2>
            <div>
              <label className="admin-label">Category</label>
              <select className="admin-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Department</label>
              <select className="admin-input" value={department} onChange={(e) => setDepartment(e.target.value as Product['department'])}>
                {DEPARTMENTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                    {isOpenDepartment(d.value) ? '' : ' (not shown in shop yet)'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Season / collection</label>
              <select className="admin-input" value={season} onChange={(e) => setSeason(e.target.value as Product['season'])}>
                {SEASONS.map((x) => (
                  <option key={x.value} value={x.value}>
                    {x.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Age group</label>
              <input className="admin-input" placeholder="e.g. 18+, 2–12 years, 0–24 months" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} />
            </div>
            <div>
              <label className="admin-label">Tags (comma separated)</label>
              <input className="admin-input" placeholder="lawn, eid, office" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </section>

          <section className="admin-card space-y-4">
            <h2 className="font-display text-lg font-bold">Fabric & care</h2>
            <div>
              <label className="admin-label">Fabric</label>
              <input className="admin-input" value={fabric} onChange={(e) => setFabric(e.target.value)} />
            </div>
            <div>
              <label className="admin-label">Care instructions</label>
              <textarea rows={3} className="admin-input" value={care} onChange={(e) => setCare(e.target.value)} />
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative h-6 w-11 rounded-full transition', checked ? 'bg-emerald-500' : 'bg-gray-300')}
      >
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition', checked ? 'left-5.5' : 'left-0.5')} />
      </button>
    </label>
  );
}
