import 'server-only';
import { cache } from 'react';
import { DEMO_CATEGORIES, DEMO_POSTS, DEMO_PRODUCTS } from './demo-data';
import { mergeSettings } from './settings';
import { isOpenDepartment } from './store-config';
import { isSupabaseConfigured } from './supabase/env';
import { createPublicClient } from './supabase/server';
import type { Category, Post, Product, SiteSettings } from './types';

/**
 * Public, read-only data for the shop. Reads Supabase when it is configured,
 * otherwise falls back to the demo catalogue so the site always renders.
 */

const PRODUCT_SELECT = '*, category:categories(*), variants:product_variants(*)';

function normalizeProduct(row: Record<string, unknown>): Product {
  const p = row as unknown as Product;
  return {
    ...p,
    price: Number(p.price),
    compare_at_price: p.compare_at_price === null ? null : Number(p.compare_at_price),
    images: p.images ?? [],
    tags: p.tags ?? [],
    variants: (p.variants ?? [])
      .map((v) => ({ ...v, price: v.price === null ? null : Number(v.price), stock: Number(v.stock) }))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return mergeSettings(null);
  const { data } = await createPublicClient().from('site_settings').select('data').eq('id', 1).maybeSingle();
  return mergeSettings((data?.data as Partial<SiteSettings>) ?? null);
});

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured()) return DEMO_CATEGORIES;
  const { data, error } = await createPublicClient().from('categories').select('*').order('sort_order');
  if (error) {
    console.error('categories', error.message);
    return [];
  }
  return data as Category[];
});

export const getProducts = cache(async (): Promise<Product[]> => {
  if (!isSupabaseConfigured()) return DEMO_PRODUCTS.filter((p) => isOpenDepartment(p.department));
  const { data, error } = await createPublicClient()
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('products', error.message);
    return [];
  }
  // Products in departments that are not open yet (see store-config.ts) stay hidden.
  return (data ?? []).map(normalizeProduct).filter((p) => isOpenDepartment(p.department));
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  if (!isSupabaseConfigured()) {
    const demo = DEMO_PRODUCTS.find((p) => p.slug === slug);
    return demo && isOpenDepartment(demo.department) ? demo : null;
  }
  const { data } = await createPublicClient()
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  const product = data ? normalizeProduct(data) : null;
  return product && isOpenDepartment(product.department) ? product : null;
});

export const getPosts = cache(async (): Promise<Post[]> => {
  if (!isSupabaseConfigured()) return DEMO_POSTS;
  const { data, error } = await createPublicClient()
    .from('posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });
  if (error) {
    console.error('posts', error.message);
    return [];
  }
  return data as Post[];
});

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  if (!isSupabaseConfigured()) return DEMO_POSTS.find((p) => p.slug === slug) ?? null;
  const { data } = await createPublicClient()
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return (data as Post) ?? null;
});

// ---------------------------------------------------------------------------
// Shop filtering (done on the server; the catalogue of a garment shop is small)
// ---------------------------------------------------------------------------

export interface ShopQuery {
  q?: string;
  category?: string;
  /** women | men | kids | girls | boys | baby | unisex */
  department?: string;
  season?: string;
  size?: string;
  color?: string;
  min?: number;
  max?: number;
  sort?: 'new' | 'price-asc' | 'price-desc' | 'popular';
  sale?: boolean;
}

export function filterProducts(products: Product[], query: ShopQuery): Product[] {
  const q = query.q?.trim().toLowerCase();
  let list = products.filter((p) => {
    if (q) {
      const hay = [p.name, p.short_description, p.category?.name, ...p.tags].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (query.category && p.category?.slug !== query.category) return false;
    if (query.department && !matchesDepartment(p, query.department)) return false;
    if (query.season && p.season !== query.season) return false;
    if (query.size && !p.variants.some((v) => v.size === query.size && v.stock > 0)) return false;
    if (query.color && !p.variants.some((v) => v.color.toLowerCase() === query.color!.toLowerCase())) return false;
    if (query.min !== undefined && p.price < query.min) return false;
    if (query.max !== undefined && p.price > query.max) return false;
    if (query.sale && !(p.compare_at_price && p.compare_at_price > p.price)) return false;
    return true;
  });

  switch (query.sort) {
    case 'price-asc':
      list = [...list].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list = [...list].sort((a, b) => b.price - a.price);
      break;
    case 'popular':
      list = [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
    default:
      list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return list;
}

/** "Women" and "Men" also include unisex styles; "Kids" covers girls, boys and baby. */
export function matchesDepartment(p: Product, department: string): boolean {
  if (department === 'kids') return p.department === 'girls' || p.department === 'boys' || p.department === 'baby';
  if (department === 'women' || department === 'men') return p.department === department || p.department === 'unisex';
  return p.department === department;
}

export function totalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}
