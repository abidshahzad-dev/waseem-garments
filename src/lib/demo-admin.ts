import 'server-only';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { DEMO_CATEGORIES, DEMO_POSTS, DEMO_PRODUCTS } from './demo-data';
import { DEFAULT_SETTINGS } from './settings';
import { isSupabaseConfigured } from './supabase/env';
import type { Message, Order, OrderItem, OrderStatus, PaymentStatus } from './types';

/**
 * Demo dashboard — for looking around the admin UI before Supabase is connected.
 *
 * It only works while the Supabase keys are missing. As soon as Supabase is
 * configured, this login is switched off and the real admin accounts are used.
 * It reads the built-in demo catalogue plus some sample orders and messages;
 * nothing can be saved.
 */
export const DEMO_ADMIN_EMAIL = 'demo@waseemgarments.test';
export const DEMO_ADMIN_PASSWORD = 'demo-admin-2026';
export const DEMO_COOKIE = 'wg_demo_admin';
export const DEMO_SAVE_MESSAGE = 'Demo mode: changes are not saved. Connect Supabase (see README) to manage the real shop.';

export const isDemoAdminAvailable = () => !isSupabaseConfigured();

export async function isDemoAdminSignedIn() {
  if (!isDemoAdminAvailable()) return false;
  return (await cookies()).get(DEMO_COOKIE)?.value === '1';
}

export const DEMO_USER = { id: 'demo-admin', email: DEMO_ADMIN_EMAIL } as unknown as User;

// ------------------------------------------------------------------ sample data

const now = Date.now();
const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

const CUSTOMERS = [
  ['Ayesha Khan', 'Lahore'],
  ['Bilal Ahmed', 'Karachi'],
  ['Sana Malik', 'Islamabad'],
  ['Usman Tariq', 'Faisalabad'],
  ['Hira Siddiqui', 'Rawalpindi'],
  ['Kamran Shah', 'Peshawar'],
  ['Mahnoor Iqbal', 'Multan'],
  ['Fahad Raza', 'Sialkot'],
  ['Zainab Hussain', 'Hyderabad'],
  ['Imran Qureshi', 'Gujranwala'],
  ['Nida Farooq', 'Quetta'],
  ['Ali Hassan', 'Bahawalpur'],
] as const;
const STATUSES: OrderStatus[] = ['pending', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'delivered', 'delivered', 'cancelled', 'pending', 'shipped', 'delivered'];

const orderItems: OrderItem[] = [];
const orders: Order[] = CUSTOMERS.map(([name, city], i) => {
  const id = `9000000${i.toString(16)}-0000-4000-8000-000000000000`;
  const picks = [DEMO_PRODUCTS[(i * 3) % DEMO_PRODUCTS.length], DEMO_PRODUCTS[(i * 7 + 2) % DEMO_PRODUCTS.length]].slice(0, (i % 2) + 1);
  let subtotal = 0;
  picks.forEach((p, j) => {
    const v = p.variants[(i + j) % p.variants.length];
    const quantity = (i + j) % 3 === 0 ? 2 : 1;
    const line = p.price * quantity;
    subtotal += line;
    orderItems.push({ id: `${id}-${j}`, order_id: id, product_id: p.id, variant_id: v?.id ?? null, product_name: p.name, size: v?.size ?? null, color: v?.color ?? null, image_url: p.images[0] ?? null, unit_price: p.price, quantity, line_total: line });
  });
  const shipping = subtotal >= DEFAULT_SETTINGS.freeShippingOver ? 0 : DEFAULT_SETTINGS.shippingFee;
  const status = STATUSES[i];
  const payment_status: PaymentStatus = status === 'delivered' ? 'paid' : status === 'cancelled' ? 'refunded' : 'unpaid';
  const created = ago(i * 31 + 3);
  return {
    id,
    order_number: `WG-${(10421 - i).toString()}`,
    customer_name: name,
    email: `${name.split(' ')[0].toLowerCase()}@example.com`,
    phone: `0300 00000${(10 + i).toString()}`,
    address: `House ${12 + i}, Street ${3 + (i % 5)}, Block ${String.fromCharCode(65 + (i % 6))}`,
    city,
    postal_code: null,
    notes: i % 4 === 0 ? 'Please call before delivery.' : null,
    payment_method: i % 3 === 0 ? 'bank_transfer' : 'cod',
    payment_status,
    status,
    subtotal,
    shipping_fee: shipping,
    total: subtotal + shipping,
    admin_note: null,
    created_at: created,
    updated_at: created,
  };
});

const messages: Message[] = [
  { id: 'm1', name: 'Ayesha Khan', email: 'ayesha@example.com', phone: '0300 0000010', subject: 'Size for my son', message: 'My son is 7 years old and 124 cm tall. Which size should I order in the waistcoat set?', is_read: false, created_at: ago(5) },
  { id: 'm2', name: 'Bilal Ahmed', email: 'bilal@example.com', phone: null, subject: 'Eid delivery', message: 'If I order today, will the kurta shalwar reach Karachi before Eid?', is_read: false, created_at: ago(26) },
  { id: 'm3', name: 'Sana Malik', email: 'sana@example.com', phone: '0300 0000012', subject: 'Exchange', message: 'The frock is a little small. Can I exchange it for the next size?', is_read: true, created_at: ago(70) },
  { id: 'm4', name: 'Hira Siddiqui', email: 'hira@example.com', phone: null, subject: 'Bulk order for school', message: 'Do you take bulk orders for school function outfits (25 boys)?', is_read: true, created_at: ago(140) },
];

const TABLES: Record<string, Record<string, unknown>[]> = {
  categories: DEMO_CATEGORIES as unknown as Record<string, unknown>[],
  products: DEMO_PRODUCTS.map(({ category: _c, variants: _v, ...p }) => p) as unknown as Record<string, unknown>[],
  product_variants: DEMO_PRODUCTS.flatMap((p) => p.variants) as unknown as Record<string, unknown>[],
  posts: DEMO_POSTS as unknown as Record<string, unknown>[],
  orders: orders as unknown as Record<string, unknown>[],
  order_items: orderItems as unknown as Record<string, unknown>[],
  messages: messages as unknown as Record<string, unknown>[],
  subscribers: [
    { email: 'parent1@example.com', created_at: ago(8) },
    { email: 'parent2@example.com', created_at: ago(50) },
    { email: 'parent3@example.com', created_at: ago(120) },
  ],
  site_settings: [{ id: 1, data: DEFAULT_SETTINGS }],
  admins: [{ user_id: DEMO_USER.id, email: DEMO_ADMIN_EMAIL, created_at: ago(24 * 30) }],
};

/** Related rows the dashboard asks for with "alias:table(...)" in select(). */
function withRelations(table: string, row: Record<string, unknown>, select: string) {
  const out = { ...row };
  if (table === 'products') {
    if (select.includes('categories')) out.category = TABLES.categories.find((c) => c.id === row.category_id) ?? null;
    if (select.includes('product_variants')) out.variants = TABLES.product_variants.filter((v) => v.product_id === row.id);
  }
  if (table === 'product_variants' && select.includes('products')) out.product = TABLES.products.find((p) => p.id === row.product_id) ?? null;
  if (table === 'orders' && select.includes('order_items')) out.items = TABLES.order_items.filter((it) => it.order_id === row.id);
  return out;
}

type Filter = (row: Record<string, unknown>) => boolean;
const like = (value: unknown, pattern: string) => {
  const re = new RegExp(`^${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*')}$`, 'i');
  return re.test(String(value ?? ''));
};

/** A tiny, read-only stand-in for the Supabase query builder. */
class DemoQuery {
  private filters: Filter[] = [];
  private sort: { col: string; asc: boolean }[] = [];
  private from = 0;
  private to = Infinity;
  private selectCols = '*';
  private countMode = false;
  private head = false;
  private one: 'single' | 'maybe' | null = null;
  private write = false;

  constructor(private table: string) {}

  select(cols = '*', opts?: { count?: string; head?: boolean }) {
    this.selectCols = cols;
    this.countMode = Boolean(opts?.count);
    this.head = Boolean(opts?.head);
    return this;
  }
  insert() { this.write = true; return this; }
  update() { this.write = true; return this; }
  upsert() { this.write = true; return this; }
  delete() { this.write = true; return this; }
  eq(col: string, v: unknown) { this.filters.push((r) => String(r[col]) === String(v)); return this; }
  neq(col: string, v: unknown) { this.filters.push((r) => String(r[col]) !== String(v)); return this; }
  gte(col: string, v: unknown) { this.filters.push((r) => String(r[col]) >= String(v) || Number(r[col]) >= Number(v)); return this; }
  lte(col: string, v: unknown) { this.filters.push((r) => Number(r[col]) <= Number(v) || (isNaN(Number(v)) && String(r[col]) <= String(v))); return this; }
  in(col: string, vs: unknown[]) { this.filters.push((r) => vs.map(String).includes(String(r[col]))); return this; }
  ilike(col: string, pattern: string) { this.filters.push((r) => like(r[col], pattern)); return this; }
  or(expr: string) {
    const parts = expr.split(',').map((p) => p.split('.ilike.'));
    this.filters.push((r) => parts.some(([col, pattern]) => pattern !== undefined && like(r[col], pattern)));
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) { this.sort.push({ col, asc: opts?.ascending ?? true }); return this; }
  limit(n: number) { this.to = this.from + n - 1; return this; }
  range(a: number, b: number) { this.from = a; this.to = b; return this; }
  maybeSingle() { this.one = 'maybe'; return this; }
  single() { this.one = 'single'; return this; }

  private run() {
    if (this.write) return { data: null, error: { message: DEMO_SAVE_MESSAGE }, count: null };
    let rows = (TABLES[this.table] ?? []).filter((r) => this.filters.every((f) => f(r)));
    for (const { col, asc } of [...this.sort].reverse()) {
      rows = [...rows].sort((a, b) => {
        const x = a[col] as string | number, y = b[col] as string | number;
        return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1);
      });
    }
    const count = rows.length;
    if (this.head) return { data: null, error: null, count };
    const page = rows.slice(this.from, this.to === Infinity ? undefined : this.to + 1).map((r) => withRelations(this.table, r, this.selectCols));
    if (this.one) {
      const first = page[0] ?? null;
      if (!first && this.one === 'single') return { data: null, error: { message: 'Not found' }, count };
      return { data: first, error: null, count };
    }
    return { data: page, error: null, count: this.countMode ? count : null };
  }

  then<T>(resolve: (v: ReturnType<DemoQuery['run']>) => T, reject?: (e: unknown) => T) {
    try {
      return Promise.resolve(resolve(this.run()));
    } catch (e) {
      return reject ? Promise.resolve(reject(e)) : Promise.reject(e);
    }
  }
}

export function createDemoClient(): SupabaseClient {
  const client = {
    from: (table: string) => new DemoQuery(table),
    rpc: async () => ({ data: null, error: { message: DEMO_SAVE_MESSAGE } }),
    auth: { signOut: async () => ({ error: null }), getUser: async () => ({ data: { user: DEMO_USER }, error: null }) },
  };
  return client as unknown as SupabaseClient;
}
