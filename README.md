# Waseem Garments: kidswear store for boys, girls & baby + admin dashboard

A complete online clothing store built with **Next.js 16 (App Router)**, **Supabase** (database, login, image storage) and **Tailwind CSS 4**. Ready to deploy on **Vercel**.

> **Look and feel: a modern Pakistani fashion house.** White page, black type, a centred wordmark (WASEEM / GARMENTS), an uppercase category bar with photo mega menus, a full-width photo slider, square-edged product grids and seasonal banners. Deep maroon for Eid moments, red only for sale prices. Type is **Jost** (headings, navigation, buttons) and **Inter** (reading text).
>
> **Right now the shop sells kidswear only:** boys (2–12 years), girls (2–12 years) and baby (0–24 months), with Eid & festive, summer and winter collections. Women's and men's pages are built but hidden (see **Opening the women's and men's departments** below).

---

## What's inside

### Shop pages
| Page | URL |
|---|---|
| Home (photo slider, Boys/Girls/Baby tiles, new arrivals, **boys under-12 spotlight** with shop-by-age and category tabs, categories, winter & summer banners, Eid edit, journal, services) | `/` |
| About / our story | `/about` |
| Shop with filters (boys/girls/baby, season, category, size, colour, price, on sale, search, sort) | `/shop` |
| **Collection landing pages** with their own SEO text: kids, boys, girls, baby, festive (Eid), summer, winter, new-in, sale | `/collections/[slug]` |
| Product details (photo gallery, colour + size pickers, stock warnings, size guide link, related products) | `/product/[slug]` |
| Cart | `/cart` (plus a slide-out mini cart) |
| Checkout (cash on delivery or bank transfer, free-delivery meter) | `/checkout` |
| Order confirmation | `/order-success` |
| Contact (form + phone, WhatsApp, email, map link) | `/contact` |
| Wishlist | `/wishlist` |
| Blog / Journal list and **post page** | `/blog`, `/blog/[slug]` |
| Extra pages added: Track order, Size guide, FAQ, Shipping & returns, Privacy policy, Terms, 404 | `/track-order`, `/size-guide`, `/faq`, `/shipping-returns`, `/privacy-policy`, `/terms` |

Also: header mega menu, floating WhatsApp button, newsletter sign-up and full SEO (see **SEO & Google** below).

### Admin dashboard (`/admin`)
| Section | What you can do |
|---|---|
| Overview | Revenue and orders this month, pending orders, a 14-day sales chart, low-stock alerts, latest orders |
| Orders | Filter by status, search, open an order, change order status and payment status, add private notes, WhatsApp the customer, print a packing slip. Cancelling an order puts its items back in stock. |
| Products | Add, edit, hide or delete products; choose the **department** (women, men, unisex, girls, boys, baby) and **season** (summer, winter, festive, all); upload several photos; set price and sale price; **sizes × colours variants with their own stock, SKU and optional price**; size presets for women, men, waist, kids and baby |
| Categories | Add, edit, delete and sort collections, with colour and image |
| Blog posts | Write posts with simple formatting and a live preview, cover image, draft/publish |
| Messages | Contact-form messages (mark read, reply, delete) and newsletter subscribers (download CSV) |
| Customers | Every customer built from their orders: number of orders, total spent, last order |
| Site settings | Announcement bar, **home slider (3 slides: photo, headline, text, button, link)**, welcome text, about text and photo, phone, WhatsApp, email, address, social links, delivery fee, free-delivery amount, bank details |
| Team | Add or remove admins |

### APIs (`/api`)
| Method & path | Purpose |
|---|---|
| `GET /api/products` | Product list (JSON). Query: `q, category, department (women, men, kids, girls, boys, baby, unisex), season (summer, winter, festive, all), size, color, min, max, sort, sale=1` |
| `GET /api/products/[slug]` | One product with variants |
| `POST /api/orders` | Place an order. Prices, stock and delivery fee are checked **in the database**, never trusted from the browser |
| `POST /api/orders/track` | Order status by order number + phone |
| `POST /api/contact` | Save a contact message |
| `POST /api/newsletter` | Subscribe an email |
| `POST /api/admin/upload` | Admins only: returns a 5-minute Amazon S3 upload link for one photo |

### Security
- Postgres **row level security** on every table: shoppers can only read active products, categories, published posts and settings. Only users listed in the `admins` table can change anything.
- Orders are created by one database function (`place_order`) that locks stock, checks prices and saves everything in a single transaction.
- The service-role key is used only on the server. Public forms have input checks and a basic rate limit, and the contact form has a spam trap.

---

## Folder map

```
supabase/
  schema.sql                             ← run once in a new Supabase project
  upgrade-001-departments-seasons.sql    ← only for databases created from the older kids-only schema
  make-admin.sql                         ← gives a user dashboard access
src/
  app/(store)/      ← all shop pages
  app/admin/        ← dashboard: (auth) login pages, (panel) dashboard pages, actions/ server actions
  app/api/          ← public APIs
  app/(store)/collections/[slug]/ ← collection landing pages
  components/       ← brand/, home/ (slider, product rows), product/, store/, blog/, admin/
  lib/              ← data loading, Supabase clients, validation, demo catalogue, settings
  lib/collections.ts  ← collection names, SEO titles/descriptions and intro text
  lib/seo.tsx         ← site address, structured data (JSON-LD) helpers
  lib/stock-photos.ts ← free placeholder photos used until you upload your own
  lib/image-loader.ts ← how images are resized
  proxy.ts          ← protects /admin (Next.js 16 replacement for middleware)
```

---

## Setup (do this once, on the laptop that will deploy)

Needs **Node.js 20.12 or newer** (24 recommended).

### 1. Install and preview
```bash
npm install
npm run dev
```
Open http://localhost:3000. Without Supabase the shop runs on **demo products** so you can see the design straight away (orders are not saved in demo mode).

**Demo dashboard:** without Supabase you can also open http://localhost:3000/admin/login and sign in with the demo login shown on that page (it is set in `src/lib/demo-admin.ts`). It shows the dashboard with sample orders, messages and the demo catalogue. Nothing is saved, and photo uploads are off. The demo login switches itself off as soon as the Supabase keys are added, so it can never be used on the live shop.

### 2. Create the Supabase project
1. Go to https://supabase.com → **New project** (choose a region close to Pakistan, e.g. Mumbai or Singapore).
2. Create the tables. Pick **one** way:
   - **From your laptop:** in Supabase click **Connect** → **Session pooler**, copy the connection string, put your database password in it and save it in `.env` as `SUPABASE_DB_URL`. Then run `npm run db:setup`. It runs `supabase/schema.sql` and lists every table it made.
   - **In the browser:** **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, click **Run**.

   Both are safe to run again after an update.
   - Already ran an **older** `schema.sql` (the kids-only version with a `gender` column)? Run `supabase/upgrade-001-departments-seasons.sql` once first. It renames `gender` to `department` and adds `season`; existing products keep their data.
3. Open **Project Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret)
4. Copy `.env.example` to `.env` (or `.env.local`) and fill in those values.
5. Run `npm run check:setup`. It shows which settings are present and whether every table and the S3 bucket answer. It prints names only, never secret values.

### 3. Create the first admin
1. Supabase → **Authentication → Users → Add user → Create new user**. Enter the owner's email and a strong password, tick **Auto Confirm User**.
2. Run `npm run db:setup -- --admin owner@example.com` with that email (or change the email in `supabase/make-admin.sql` and run it in the SQL Editor).
3. Restart `npm run dev`, open http://localhost:3000/admin and sign in.
4. Go to **Site settings** → **Import demo content** to fill the shop with sample products (edit or delete them later), then add your real details: phone, WhatsApp, address, delivery fee, bank details.

More admins can then be added from **Dashboard → Team**.

### 4. Password reset emails
Supabase → **Authentication → URL Configuration**:
- **Site URL**: your live address, e.g. `https://waseemgarments.com`
- **Redirect URLs**: add `https://waseemgarments.com/auth/callback` and `http://localhost:3000/auth/callback`

### 5. Image uploads (S3)
Dashboard photos (products, categories, blog covers, slider and banners) go straight from the browser to your bucket, using a 5-minute upload link that only signed-in admins can get. Photos never pass through Vercel. Without the S3 settings, uploads go to the Supabase Storage `media` bucket instead.

**Option A: Supabase Storage's S3 connection (simplest, what this shop uses).**
1. Supabase → **Storage**: make sure the bucket exists (`media` is created by `npm run db:setup`) and is **Public**.
2. Supabase → **Storage → S3**: copy the **Endpoint** and **Region**, and create an **access key**.
3. Set `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY`.
4. Run `npm run check:setup`. It uploads, views and deletes one tiny test image.

**Option B: Amazon S3.**

1. **Create the bucket:** AWS → S3 → **Create bucket**, e.g. `waseem-garments-media`, region **Asia Pacific (Mumbai) `ap-south-1`**. Under *Block Public Access* untick **Block public access via new public bucket policies** and **Block public and cross-account access via any public bucket policies** (keep the two ACL boxes ticked). Leave *Object Ownership* as **ACLs disabled**.
2. **Let shoppers see the photos:** bucket → **Permissions → Bucket policy**, paste `aws/s3-bucket-policy.json` and replace `YOUR-BUCKET-NAME`. Only the image folders become public.
3. **Allow uploads from the dashboard:** bucket → **Permissions → Cross-origin resource sharing (CORS)**, paste `aws/s3-cors.json`. Put your own domains in `AllowedOrigins`.
4. **Create upload keys:** AWS → IAM → **Users → Create user** (e.g. `waseem-garments-uploads`, no console access) → **Attach policies directly → Create policy → JSON**, paste `aws/iam-upload-user-policy.json` with your bucket name. Then user → **Security credentials → Create access key → Application running outside AWS**.
5. Add to `.env` and to Vercel: `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. Vercel reserves the `AWS_*` names, so use these `S3_*` names.
6. Optional, faster worldwide: put **CloudFront** in front of the bucket and set `S3_PUBLIC_URL` to its address (e.g. `https://media.waseemgarments.com`).
7. Run `npm run check:setup`. The S3 lines should say *ok*.

### 6. Order emails
Every customer gets an order confirmation email with your logo, the items, total, delivery address and payment instructions, right after they place an order. Set up **one** sender:

- **Gmail (quickest):** turn on 2-step verification on the Gmail account, then Google Account → **Security → App passwords** → create one. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=` the Gmail address, `SMTP_PASS=` the 16-letter app password, and `EMAIL_FROM=Waseem Garments <that Gmail address>`. Gmail allows about 500 emails a day.
- **Resend (best for a shop domain):** sign up at resend.com, add and verify `waseemgarments.com` under **Domains**, create an API key, and set `RESEND_API_KEY` and `EMAIL_FROM=Waseem Garments <orders@waseemgarments.com>`. Until the domain is verified, Resend only delivers to your own address.

Optional: `ORDER_ALERT_EMAIL` gets a hidden copy of every confirmation. The logo in emails loads from `NEXT_PUBLIC_SITE_URL`, so set it to the live address. Without email settings, orders still work and no email is sent.

**Invoices:** open an order in the dashboard and click **Print invoice**. Choose *Save as PDF* to get a PDF with your logo.

### 7. Deploy on Vercel
1. Push this folder to a **private** GitHub repository. `.env` and `.env.local` are in `.gitignore`, so your secrets are never pushed.
2. https://vercel.com → **Add New → Project** → import the repository (framework is detected as Next.js).
3. Under **Environment Variables** add the values from your `.env`. You can paste the whole `.env` file into the first *Key* box and Vercel fills in every row. `SUPABASE_DB_URL` is not needed on Vercel. Set `NEXT_PUBLIC_SITE_URL` to your live address, e.g. `https://waseemgarments.com`, with no slash at the end.
4. Click **Deploy**. Then add your domain in Vercel → Project → **Domains**, update the Supabase URL settings from step 4, and add the domain to `aws/s3-cors.json` and to the bucket's CORS.

Every later `git push` to the main branch redeploys the site automatically. A new laptop only needs `git clone`, `npm install` and its own `.env`.

---

## Day-to-day use
- **New product:** Dashboard → Products → Add product → fill details → choose department and season → upload photos → in "Sizes, colours & stock" type colours like `Maroon:#7A1F3D, Ivory:#F3E6D8`, pick a size preset (Kids 2–12, Big kids, Toddler, Baby), click **Generate**, adjust stock → Save.
- **New order:** it appears in Orders as *pending* (with a red count in the menu). Call or WhatsApp to confirm, then move it through confirmed → processing → shipped → delivered. Mark payment as *paid* when the courier pays out.
- **Product photos:** portrait **3:4** (e.g. 1200 × 1600 px), JPG or WebP, ideally under 500 KB. Uploads are shown as uploaded, so resize big camera photos first (squoosh.app is free). The first photo is the main one; the second appears when shoppers hover.
- **Slider photos:** wide landscape, about 2400 × 1200 px, with the subject in the centre (the headline sits at the bottom). Set them in Site settings → Home slider.
- **Blog:** Dashboard → Blog posts. Use `## Heading`, `- list`, `**bold**`; switch on *Published* when ready.

## Commands
```bash
npm run dev        # development server
npm run build      # production build (also checks types)
npm run start      # run the production build
npm run typecheck  # TypeScript check only
npm run db:setup   # create/update the Supabase tables (add -- --admin you@example.com to grant dashboard access)
npm run check:setup  # check settings, tables and the S3 bucket (prints names only, never secrets)
```

## Opening the women's and men's departments
Everything for women and men (menus, mega menus, collection pages, filters, size charts and home tiles) is already in the code and switched off. To open them:
1. In `src/lib/store-config.ts`, add `'women'`, `'men'` (and `'unisex'` if needed) to `OPEN_DEPARTMENTS`.
2. Add their products in the dashboard (the Department list marks closed departments as "not shown in shop yet").
3. Put photos for their home tiles in `BRAND_PHOTOS.deptWomen` / `deptMen` in `src/lib/stock-photos.ts`, review the collection text in `src/lib/collections.ts`, and redeploy.

While a department is closed, its products, pages and menu items stay hidden from shoppers and from Google.

## Placeholder photos (replace before launch)
Until you upload your own photos, the shop uses free photos of **Pakistani children** from **Unsplash** (https://unsplash.com/license — free for commercial use, no credit required). Each one was checked to be taken in Pakistan or by a Pakistan-based photographer; the city is noted next to each photo in the file. They are listed in `src/lib/stock-photos.ts` and are used for demo products, categories, journal posts, the home slider, the Boys/Girls/Baby tiles, the boys spotlight, the menu photos, the season banners and the about page.

- They are only placeholders: they do not show your actual products, and some do not match the demo colours. Shoppers must see the real item, so **replace every product photo with your own** before you go live.
- **Import demo content** copies these photo links into your database. Replace them in Dashboard → Products / Categories / Blog posts.
- The home tiles, menu photos, season banners and Eid banner are set in `src/lib/stock-photos.ts` (`BRAND_PHOTOS`). Put your own photo links there, or ask a developer to make them editable in the dashboard.
- Once nothing uses Unsplash any more, you can remove the `images.unsplash.com` line from `next.config.ts`.

## SEO & Google
Built in:
- A unique title, description and **canonical link** on every page; Open Graph/Twitter tags plus a generated share image (`/opengraph-image`) for WhatsApp, Facebook and X.
- **Structured data (JSON-LD)** for Google: the store (`ClothingStore`), site search box (`WebSite`), every product (price, stock, sizes/colours, delivery time, 7-day exchange), breadcrumbs, collection lists, journal articles and the FAQ.
- `sitemap.xml` (home, shop, all collections, products with images, posts, info pages) and `robots.txt` (keeps admin, cart, checkout and wishlist out of Google). Filtered shop URLs are set to *noindex* so they don't compete with the collection pages.
- Fast pages: static generation with hourly-or-better refresh, responsive images, `next/font` fonts, and security headers.

After deploying:
1. Set `NEXT_PUBLIC_SITE_URL` to the live address (canonical links and the sitemap use it).
2. Open **Google Search Console** → add your domain. If you choose the *HTML tag* method, copy only the `content` value into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel and redeploy.
3. In Search Console → **Sitemaps**, submit `https://your-domain/sitemap.xml`.
4. Create a free **Google Business Profile** with the same shop name, address and phone as in Site settings: it helps the shop appear in Google Maps and local results.
5. Keep writing: a journal post every week or two (fit guides, Eid outfit ideas, care tips) and good product descriptions are what bring visitors over time. Edit collection page text in `src/lib/collections.ts`.

## Changing the look
- Colours, fonts, buttons, labels: `src/app/globals.css` (the `@theme` block at the top) and the fonts in `src/app/layout.tsx`.
- Header menu and dropdowns: `src/components/store/site-header.tsx`. Footer: `site-footer.tsx`.
- Home page sections: `src/app/(store)/page.tsx`. Slider: `src/components/home/hero-slider.tsx`.
- Logo: the files in `public/brand/` (full logo, name only and crest, in red and white), shown by `src/components/brand/logo.tsx`. Favicon and app icons: `src/app/icon.png`, `src/app/apple-icon.png`, `public/brand/icon-192.png` and `icon-512.png`. Brand colour: `--color-brand` (#9B0100, taken from the logo) in `src/app/globals.css`.
- Garment sketches (shown only when a product has no photo at all): `src/components/brand/garment-art.tsx`.
- Fixed page text (FAQ, policies, size chart): the matching file in `src/app/(store)/`.

## Analytics (built in, no Google Analytics needed)

Dashboard -> **Analytics** shows, for today / 7 / 30 / 90 days / 12 months, with the change against the period before:

- visitors, visits, page views, product views, searches, add-to-cart, orders and sales, plus a visits-per-day chart
- the visit -> product -> cart -> checkout -> order funnel
- most viewed pages and landing pages, most viewed products (with add-to-cart counts)
- what people search for, and searches that found nothing
- where visitors come from: direct, Google and other search engines, social media, other websites, email and **campaign links**
- most clicked buttons and links, devices and countries, and visitors on the shop right now (updates every 30 s)
- a **campaign link builder**: make a link for WhatsApp, Instagram, Facebook, TikTok, ads or a QR flyer and see its visits and orders.
  A quick alternative is `?ref=name` on any shop address.

How it works: `src/components/store/analytics-tracker.tsx` sends anonymous events to `/api/track`, which stores them in
`analytics_events` (`supabase/schema.sql`); `analytics_summary()` and `analytics_live()` do the counting.
No cookies banner is needed: a random id per browser, no names, emails or IP addresses. Bots and browsers that have
opened the dashboard are not counted. Run `npm run db:setup` once to create the table.

## SEO and AI search

- `/sitemap.xml`: home, shop, collections, every product (with photos), blog posts and info pages; refreshed hourly.
- `/robots.txt`: open to Google, Bing and the AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot, Meta AI, Apple);
  closed for `/admin`, `/api`, `/auth`, cart, checkout and personal pages, which also send `X-Robots-Tag: noindex`.
- `/llms.txt`: a plain-text guide to the shop for AI tools, built from the live catalogue.
- Every page has its own title, description and canonical link; products, FAQ, articles, breadcrumbs and the
  organisation have structured data (JSON-LD) for rich results.
- Set `NEXT_PUBLIC_SITE_URL` to your real domain in Vercel. After going live, add the site in
  [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters)
  (Bing also feeds ChatGPT and Copilot), submit `<your domain>/sitemap.xml`, and put the Google verification code in
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
