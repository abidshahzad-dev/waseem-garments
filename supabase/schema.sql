-- =====================================================================
-- Waseem Garments - complete database schema for Supabase
-- Run this whole file once in Supabase -> SQL Editor -> New query -> Run.
-- It is safe to run again: it uses "if not exists" / "or replace".
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Admins: only users listed here can open the dashboard and change data.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  image_url   text,
  color       text default '#FFD8C2',
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              text not null unique,
  short_description text,
  description       text,
  category_id       uuid references public.categories(id) on delete set null,
  department        text not null default 'unisex'
                    check (department in ('women','men','unisex','girls','boys','baby')),
  season            text not null default 'all' check (season in ('summer','winter','festive','all')),
  age_group         text,                       -- e.g. "18+", "3-8 years", "0-24 months"
  price             numeric(10,2) not null check (price >= 0),
  compare_at_price  numeric(10,2) check (compare_at_price >= 0),
  images            text[] not null default '{}',
  fabric            text,
  care              text,
  tags              text[] not null default '{}',
  art               text not null default 'tee', -- illustration used when no photo is uploaded
  is_featured       boolean not null default false,
  is_new            boolean not null default true,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

create table if not exists public.product_variants (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size       text not null,
  color      text not null,
  color_hex  text not null default '#cccccc',
  sku        text,
  price      numeric(10,2) check (price >= 0),  -- empty = use the product price
  stock      int not null default 0 check (stock >= 0),
  sort_order int not null default 0
);
create index if not exists product_variants_product_idx on public.product_variants(product_id);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique default ('WG-' || nextval('public.order_number_seq')),
  customer_name   text not null,
  email           text not null,
  phone           text not null,
  address         text not null,
  city            text not null,
  postal_code     text,
  notes           text,
  payment_method  text not null default 'cod' check (payment_method in ('cod','bank_transfer')),
  payment_status  text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  status          text not null default 'pending'
                  check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  subtotal        numeric(10,2) not null,
  shipping_fee    numeric(10,2) not null default 0,
  total           numeric(10,2) not null,
  admin_note      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  variant_id   uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size         text,
  color        text,
  image_url    text,
  unit_price   numeric(10,2) not null,
  quantity     int not null check (quantity > 0),
  line_total   numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------------------------------------------------------------------
-- Content: blog posts, contact messages, newsletter, site settings
-- ---------------------------------------------------------------------
create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  slug         text not null unique,
  excerpt      text,
  content      text not null default '',
  cover_image  text,
  author       text default 'Waseem Garments',
  tags         text[] not null default '{}',
  is_published boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  phone      text,
  subject    text,
  message    text not null,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- One row (id = 1) holding all editable site text, contact details and shipping rules.
create table if not exists public.site_settings (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Keep updated_at fresh
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.site_settings;
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- place_order: checks stock and prices in the database, saves the order
-- and lowers stock in one transaction. Called only by the server
-- (service role) from /api/orders, never from the browser.
-- items = [{ "variant_id": "...", "quantity": 2 }, ...]
-- ---------------------------------------------------------------------
create or replace function public.place_order(customer jsonb, items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item        jsonb;
  v_variant     record;
  v_qty         int;
  v_unit        numeric(10,2);
  v_subtotal    numeric(10,2) := 0;
  v_shipping    numeric(10,2);
  v_flat_fee    numeric(10,2);
  v_free_over   numeric(10,2);
  v_order       public.orders%rowtype;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  select coalesce((data->>'shippingFee')::numeric, 250),
         coalesce((data->>'freeShippingOver')::numeric, 5000)
    into v_flat_fee, v_free_over
    from public.site_settings where id = 1;
  v_flat_fee  := coalesce(v_flat_fee, 250);
  v_free_over := coalesce(v_free_over, 5000);

  insert into public.orders (customer_name, email, phone, address, city, postal_code, notes, payment_method, subtotal, shipping_fee, total)
  values (
    customer->>'name', customer->>'email', customer->>'phone', customer->>'address',
    customer->>'city', nullif(customer->>'postalCode',''), nullif(customer->>'notes',''),
    coalesce(customer->>'paymentMethod','cod'), 0, 0, 0
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 50 then
      raise exception 'BAD_QUANTITY';
    end if;

    select v.id, v.size, v.color, v.stock, coalesce(v.price, p.price) as price,
           p.id as product_id, p.name, p.images, p.is_active
      into v_variant
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = (v_item->>'variant_id')::uuid
     for update of v;

    if not found or not v_variant.is_active then
      raise exception 'ITEM_UNAVAILABLE:%', v_item->>'variant_id';
    end if;
    if v_variant.stock < v_qty then
      raise exception 'OUT_OF_STOCK:%', v_variant.name || ' (' || v_variant.size || ', ' || v_variant.color || ')';
    end if;

    v_unit := v_variant.price;
    v_subtotal := v_subtotal + v_unit * v_qty;

    update public.product_variants set stock = stock - v_qty where id = v_variant.id;

    insert into public.order_items (order_id, product_id, variant_id, product_name, size, color, image_url, unit_price, quantity, line_total)
    values (v_order.id, v_variant.product_id, v_variant.id, v_variant.name, v_variant.size, v_variant.color,
            v_variant.images[1], v_unit, v_qty, v_unit * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= v_free_over then 0 else v_flat_fee end;

  update public.orders
     set subtotal = v_subtotal, shipping_fee = v_shipping, total = v_subtotal + v_shipping
   where id = v_order.id;

  return jsonb_build_object('id', v_order.id, 'order_number', v_order.order_number,
                            'subtotal', v_subtotal, 'shipping_fee', v_shipping, 'total', v_subtotal + v_shipping);
end;
$$;

revoke all on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

-- Put stock back when an admin cancels an order.
create or replace function public.restock_cancelled_order()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.product_variants v
       set stock = v.stock + i.quantity
      from public.order_items i
     where i.order_id = new.id and i.variant_id = v.id;
  elsif old.status = 'cancelled' and new.status <> 'cancelled' then
    -- Re-opening a cancelled order takes the stock again; refuse if it has sold out since.
    if exists (
      select 1 from public.order_items i join public.product_variants v on v.id = i.variant_id
       where i.order_id = new.id and v.stock < i.quantity
    ) then
      raise exception 'OUT_OF_STOCK: not enough stock left to re-open this order';
    end if;
    update public.product_variants v
       set stock = v.stock - i.quantity
      from public.order_items i
     where i.order_id = new.id and i.variant_id = v.id;
  end if;
  return new;
end;
$$;
drop trigger if exists orders_restock on public.orders;
create trigger orders_restock after update of status on public.orders
  for each row execute function public.restock_cancelled_order();

-- ---------------------------------------------------------------------
-- Save a product and its sizes/colours in one transaction (Dashboard -> Products).
--   * Stock is applied as a change from what the form loaded ("original_stock"),
--     so sales made while the form was open are not undone.
--   * Variants of other products are never touched; unknown ids become new rows.
--   * A variant with open (not delivered/cancelled) orders cannot be removed, so a
--     later cancellation can still put its stock back.
-- Runs with the caller's rights: row level security limits it to admins.
-- ---------------------------------------------------------------------
create or replace function public.save_product(product jsonb, variants jsonb)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_id     uuid := nullif(product->>'id', '')::uuid;
  v_row    jsonb;
  v_vid    uuid;
  v_keep   uuid[] := '{}';
  v_busy   text;
  v_i      int := 0;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN';
  end if;

  if v_id is null then
    insert into public.products (name, slug, short_description, description, category_id, department, season, age_group,
                                 price, compare_at_price, images, fabric, care, tags, art, is_featured, is_new, is_active)
    values (product->>'name', product->>'slug', product->>'short_description', product->>'description',
            nullif(product->>'category_id', '')::uuid, product->>'department', product->>'season', product->>'age_group',
            (product->>'price')::numeric, nullif(product->>'compare_at_price', '')::numeric,
            coalesce(array(select jsonb_array_elements_text(product->'images')), '{}'),
            product->>'fabric', product->>'care',
            coalesce(array(select jsonb_array_elements_text(product->'tags')), '{}'),
            product->>'art', (product->>'is_featured')::boolean, (product->>'is_new')::boolean, (product->>'is_active')::boolean)
    returning id into v_id;
  else
    update public.products set
      name = product->>'name', slug = product->>'slug', short_description = product->>'short_description',
      description = product->>'description', category_id = nullif(product->>'category_id', '')::uuid,
      department = product->>'department', season = product->>'season', age_group = product->>'age_group',
      price = (product->>'price')::numeric, compare_at_price = nullif(product->>'compare_at_price', '')::numeric,
      images = coalesce(array(select jsonb_array_elements_text(product->'images')), '{}'),
      fabric = product->>'fabric', care = product->>'care',
      tags = coalesce(array(select jsonb_array_elements_text(product->'tags')), '{}'),
      art = product->>'art', is_featured = (product->>'is_featured')::boolean,
      is_new = (product->>'is_new')::boolean, is_active = (product->>'is_active')::boolean
    where id = v_id;
    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;
  end if;

  -- Keep only ids that really belong to this product.
  select coalesce(array_agg(pv.id), '{}') into v_keep
    from public.product_variants pv
   where pv.product_id = v_id
     and pv.id in (select nullif(e->>'id', '')::uuid from jsonb_array_elements(variants) e where nullif(e->>'id', '') is not null);

  -- Refuse to remove a variant that open orders still point at.
  select pv.color || ' / ' || pv.size into v_busy
    from public.product_variants pv
    join public.order_items oi on oi.variant_id = pv.id
    join public.orders o on o.id = oi.order_id
   where pv.product_id = v_id and not (pv.id = any(v_keep))
     and o.status not in ('delivered', 'cancelled')
   limit 1;
  if v_busy is not null then
    raise exception 'VARIANT_HAS_ORDERS: %', v_busy;
  end if;

  delete from public.product_variants pv where pv.product_id = v_id and not (pv.id = any(v_keep));

  for v_row in select * from jsonb_array_elements(variants) loop
    v_vid := nullif(v_row->>'id', '')::uuid;
    if v_vid is not null and v_vid = any(v_keep) then
      update public.product_variants set
        size = v_row->>'size', color = v_row->>'color', color_hex = v_row->>'color_hex',
        sku = nullif(v_row->>'sku', ''), price = nullif(v_row->>'price', '')::numeric, sort_order = v_i,
        stock = case
                  when v_row ? 'original_stock' and nullif(v_row->>'original_stock', '') is not null
                    then greatest(stock + ((v_row->>'stock')::int - (v_row->>'original_stock')::int), 0)
                  else (v_row->>'stock')::int
                end
      where id = v_vid;
    else
      insert into public.product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
      values (v_id, v_row->>'size', v_row->>'color', v_row->>'color_hex', nullif(v_row->>'sku', ''),
              nullif(v_row->>'price', '')::numeric, (v_row->>'stock')::int, v_i);
    end if;
    v_i := v_i + 1;
  end loop;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------
-- Analytics (our own, no Google): page views, product views, searches, clicks,
-- add-to-cart and orders. Anonymous: a random visitor id from the browser, no IP,
-- no name or email. Written only by the server (/api/track), read by admins.
-- ---------------------------------------------------------------------
create table if not exists public.analytics_events (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  type         text not null check (type in ('pageview','search','click','add_to_cart','checkout','purchase')),
  visitor_id   text not null,
  session_id   text not null,
  path         text not null default '/',
  product_slug text,
  query        text,
  results      int,
  label        text,
  value        numeric(12,2),
  landing      boolean not null default false,
  referrer     text,               -- host only, e.g. www.google.com
  channel      text,               -- direct | search | social | campaign | referral | email
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  ref          text,               -- ?ref=... on a shared link
  device       text,               -- mobile | tablet | desktop
  country      text
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_type_created_idx on public.analytics_events (type, created_at desc);
create index if not exists analytics_events_session_idx on public.analytics_events (session_id);

-- Everything the Analytics page shows for one period, in one call (Pakistan time for days).
create or replace function public.analytics_summary(p_from timestamptz, p_to timestamptz, p_limit int default 50)
returns jsonb
language sql
stable
set search_path = public
as $$
  with ev as (
    select * from public.analytics_events where created_at >= p_from and created_at < p_to
  ),
  span as (select p_to - p_from as len),
  prev as (
    select * from public.analytics_events, span
     where created_at >= p_from - span.len and created_at < p_from
  ),
  sess as (
    -- each session's first event decides where the visit came from
    select distinct on (session_id) session_id, visitor_id, channel, referrer, utm_source, utm_medium, utm_campaign, ref, path, device, country
      from ev order by session_id, created_at
  ),
  totals as (
    select count(distinct visitor_id) as visitors, count(distinct session_id) as sessions,
           count(*) filter (where type = 'pageview') as pageviews,
           count(*) filter (where type = 'pageview' and product_slug is not null) as product_views,
           count(*) filter (where type = 'search') as searches,
           count(*) filter (where type = 'click') as clicks,
           count(*) filter (where type = 'add_to_cart') as add_to_cart,
           count(*) filter (where type = 'checkout') as checkouts,
           count(*) filter (where type = 'purchase') as purchases,
           coalesce(sum(value) filter (where type = 'purchase'), 0) as revenue
      from ev
  ),
  prev_totals as (
    select count(distinct visitor_id) as visitors, count(distinct session_id) as sessions,
           count(*) filter (where type = 'pageview') as pageviews,
           count(*) filter (where type = 'pageview' and product_slug is not null) as product_views,
           count(*) filter (where type = 'search') as searches,
           count(*) filter (where type = 'add_to_cart') as add_to_cart,
           count(*) filter (where type = 'purchase') as purchases,
           coalesce(sum(value) filter (where type = 'purchase'), 0) as revenue
      from prev
  )
  select jsonb_build_object(
    'totals', (select to_jsonb(totals) from totals),
    'previous', (select to_jsonb(prev_totals) from prev_totals),
    'daily', coalesce((
      select jsonb_agg(d order by d.day) from (
        select to_char(created_at at time zone 'Asia/Karachi', 'YYYY-MM-DD') as day,
               count(distinct visitor_id) as visitors,
               count(*) filter (where type = 'pageview') as pageviews,
               count(*) filter (where type = 'purchase') as purchases
          from ev group by 1
      ) d), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(x) from (
        select path as key, count(*) as count, count(distinct visitor_id) as visitors
          from ev where type = 'pageview' group by path order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'landing_pages', coalesce((
      select jsonb_agg(x) from (
        select path as key, count(*) as count from sess group by path order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'products', coalesce((
      select jsonb_agg(x) from (
        select e.product_slug as key, coalesce(max(pr.name), e.product_slug) as name,
               count(*) filter (where e.type = 'pageview') as count,
               count(distinct e.visitor_id) filter (where e.type = 'pageview') as visitors,
               count(*) filter (where e.type = 'add_to_cart') as add_to_cart
          from ev e left join public.products pr on pr.slug = e.product_slug
         where e.product_slug is not null and e.type in ('pageview', 'add_to_cart')
         group by e.product_slug order by count(*) filter (where e.type = 'pageview') desc limit p_limit
      ) x), '[]'::jsonb),
    'searches', coalesce((
      select jsonb_agg(x) from (
        select lower(trim(query)) as key, count(*) as count,
               round(avg(results)) as avg_results, count(*) filter (where results = 0) as no_results
          from ev where type = 'search' and query is not null and trim(query) <> ''
         group by lower(trim(query)) order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'channels', coalesce((
      select jsonb_agg(x) from (
        select coalesce(channel, 'direct') as key, count(*) as count, count(distinct visitor_id) as visitors
          from sess group by 1 order by count(*) desc
      ) x), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(x) from (
        select referrer as key, count(*) as count from sess where referrer is not null group by referrer order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(x) from (
        select coalesce(nullif(s.utm_campaign, ''), nullif(s.ref, '')) as key,
               max(s.utm_source) as source, max(s.utm_medium) as medium,
               count(*) as count,
               (select count(*) from ev p where p.type = 'purchase' and p.session_id = any(array_agg(s.session_id))) as purchases
          from sess s where coalesce(nullif(s.utm_campaign, ''), nullif(s.ref, '')) is not null
         group by 1 order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'clicks', coalesce((
      select jsonb_agg(x) from (
        select label as key, count(*) as count, count(distinct visitor_id) as visitors, mode() within group (order by path) as page
          from ev where type = 'click' and label is not null group by label order by count(*) desc limit p_limit
      ) x), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(x) from (
        select coalesce(device, 'unknown') as key, count(*) as count from sess group by 1 order by count(*) desc
      ) x), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(x) from (
        select coalesce(country, 'unknown') as key, count(*) as count from sess group by 1 order by count(*) desc limit p_limit
      ) x), '[]'::jsonb)
  );
$$;

-- Visitors active in the last few minutes (the "live" counter).
create or replace function public.analytics_live(p_minutes int default 5)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'visitors', count(distinct visitor_id),
    'pages', coalesce((
      select jsonb_agg(x) from (
        select path as key, count(distinct visitor_id) as count from public.analytics_events
         where created_at > now() - make_interval(mins => p_minutes) and type = 'pageview'
         group by path order by 2 desc limit 8
      ) x), '[]'::jsonb)
  )
  from public.analytics_events where created_at > now() - make_interval(mins => p_minutes);
$$;

-- ---------------------------------------------------------------------
-- Row level security
--   * Shoppers (anon) can read active products, categories, published posts, settings.
--   * Orders, messages and subscribers are written only by the server (service role).
--   * Admins (listed in public.admins) can read and change everything.
-- ---------------------------------------------------------------------
alter table public.admins           enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.posts            enable row level security;
alter table public.messages         enable row level security;
alter table public.subscribers      enable row level security;
alter table public.site_settings    enable row level security;
alter table public.analytics_events enable row level security;

-- public read
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (is_active or public.is_admin());

drop policy if exists "public read variants" on public.product_variants;
create policy "public read variants" on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_admin()))
);

drop policy if exists "public read posts" on public.posts;
create policy "public read posts" on public.posts for select using (is_published or public.is_admin());

drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select using (true);

-- admin full access
do $$
declare t text;
begin
  foreach t in array array['categories','products','product_variants','orders','order_items','posts','messages','subscribers','site_settings','analytics_events'] loop
    execute format('drop policy if exists "admin all %1$s" on public.%1$I', t);
    execute format('create policy "admin all %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- API access. Newer Supabase projects do not expose new tables automatically,
-- so grant them here. Row level security above still decides which rows each role sees.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant select on public.categories, public.products, public.product_variants, public.posts, public.site_settings to anon;

grant execute on function public.is_admin() to anon, authenticated, service_role;
revoke execute on function public.save_product(jsonb, jsonb) from public, anon;
grant execute on function public.save_product(jsonb, jsonb) to authenticated, service_role;
revoke execute on function public.analytics_summary(timestamptz, timestamptz, int) from public, anon;
grant execute on function public.analytics_summary(timestamptz, timestamptz, int) to authenticated, service_role;
revoke execute on function public.analytics_live(int) from public, anon;
grant execute on function public.analytics_live(int) to authenticated, service_role;
revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

-- ---------------------------------------------------------------------
-- Storage bucket for product, post and banner images
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
