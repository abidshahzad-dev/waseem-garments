import { isOpenDepartment } from './store-config';
import type { Department, Product } from './types';

/**
 * Landing pages at /collections/[slug]. Each has its own crawlable URL,
 * title, description and introduction — written for search engines and people.
 */
export interface Collection {
  slug: string;
  name: string;
  /** Short line used in menus and cards. */
  tagline: string;
  /** <title> and Google result title. Keep under ~60 characters. */
  seoTitle: string;
  /** Meta description. Keep under ~155 characters. */
  seoDescription: string;
  /** Opening paragraph shown on the page. */
  intro: string;
  /** Colour field behind the page header. */
  tone: 'brand' | 'night' | 'sun' | 'stone' | 'accent';
  /** Departments this page is for. It is hidden until one of them is open. */
  departments?: Department[];
  match: (p: Product) => boolean;
}

const isKids = (p: Product) => p.department === 'girls' || p.department === 'boys' || p.department === 'baby';

export const COLLECTIONS: Collection[] = [
  {
    slug: 'kids',
    name: 'All kids',
    tagline: 'Girls, boys and baby, 0–12 years',
    seoTitle: 'Kids clothes online in Pakistan — girls, boys & baby',
    seoDescription: 'Shop kids clothes made in Pakistan: boys kurta shalwar, shirts and jeans, girls frocks and kurtis, baby rompers. Ages 0–12. Cash on delivery nationwide.',
    intro:
      'Clothes made for climbing, twirling and growing. Breathable cotton, seams that never scratch and sizes from newborn to twelve years, stitched in Pakistan for Pakistani weather.',
    tone: 'sun',
    departments: ['girls', 'boys', 'baby'],
    match: isKids,
  },
  {
    slug: 'boys',
    name: 'Boys',
    tagline: 'Kurta shalwar, shirts, jeans & jackets, 2–12 years',
    seoTitle: 'Boys clothes 2–12 years — kurta shalwar, shirts & jeans',
    seoDescription: 'Boys clothing for ages 2 to 12: Eid kurta shalwar and waistcoats, polos, shirts, cargo pants, jeans, hoodies and puffer jackets. Delivered across Pakistan.',
    intro:
      'Everything a boy under twelve needs, from Eid morning to the school run. Kurta shalwar with soft collars, waistcoat sets that look sharp in photos, polos and shirts for every day, jeans with adjustable waists, and warm layers for winter. Sizes 2 to 12 years.',
    tone: 'night',
    departments: ['boys'],
    match: (p) => p.department === 'boys',
  },
  {
    slug: 'girls',
    name: 'Girls',
    tagline: 'Frocks, kurtis & co-ords, 2–12 years',
    seoTitle: 'Girls clothes 2–12 years — frocks, kurtis & shalwar suits',
    seoDescription: 'Girls clothing for ages 2 to 12: printed lawn kurtis, frocks, gharara sets, co-ords, cardigans and winter jackets. Cash on delivery across Pakistan.',
    intro:
      'Pretty, practical and easy to move in. Printed kurti and shalwar sets for summer, twirly frocks for parties, festive gharara sets for Eid and soft knits for winter, all lined where it matters. Sizes 2 to 12 years.',
    tone: 'stone',
    departments: ['girls'],
    match: (p) => p.department === 'girls',
  },
  {
    slug: 'baby',
    name: 'Baby',
    tagline: 'Newborn to 24 months',
    seoTitle: 'Baby clothes 0–24 months — rompers, kurta sets & knits',
    seoDescription: 'Gentle cotton baby clothes from newborn to 24 months: rompers, bodysuits, first kurta sets and knitted winter sets. Gift-ready, delivered across Pakistan.',
    intro: 'Soft cotton, flat seams and snaps that make changes quick. From the first week home to the first Eid, in sizes from newborn to 24 months.',
    tone: 'sun',
    departments: ['baby'],
    match: (p) => p.department === 'baby',
  },
  {
    slug: 'festive',
    name: 'Eid & festive',
    tagline: 'Kurta shalwar, waistcoats & gharara sets',
    seoTitle: 'Kids Eid clothes — boys kurta shalwar & girls festive wear',
    seoDescription: 'Eid and wedding outfits for kids: boys kurta shalwar and waistcoat sets, girls gharara and frock suits, baby kurta sets. Order early for festive delivery.',
    intro:
      'Occasion wear that children are happy to keep on all day. Soft linings, collars that do not scratch, and matching outfits for brothers and sisters, from the mehndi to Eid morning.',
    tone: 'brand',
    match: (p) => p.season === 'festive',
  },
  {
    slug: 'summer',
    name: 'Summer edit',
    tagline: 'Lawn, cotton and linen-blend',
    seoTitle: 'Kids summer clothes — lawn, cotton & linen',
    seoDescription: 'Cool summer clothes for kids: lawn kurtis, cotton kurta pajama, polos, tees and shorts that breathe in the Pakistani heat.',
    intro:
      'Everything in this edit is chosen to breathe: fine lawn, soft cotton and cotton-linen. Light colours, relaxed cuts and fabrics that dry fast after a wash.',
    tone: 'sun',
    match: (p) => p.season === 'summer',
  },
  {
    slug: 'winter',
    name: 'Winter edit',
    tagline: 'Jackets, knits and fleece',
    seoTitle: 'Kids winter clothes — jackets, sweaters & hoodies',
    seoDescription: 'Warm winter clothes for kids: puffer jackets, fleece hoodies, knitted sweaters, khaddar kurta shalwar and baby knit sets, for ages 0–12.',
    intro:
      'Warmth without bulk, for cold school mornings and colder evenings. Puffer jackets that pack small, fleece that is brushed on the inside, soft knits and khaddar for winter Eid.',
    tone: 'night',
    match: (p) => p.season === 'winter',
  },
  {
    slug: 'new-in',
    name: 'New in',
    tagline: 'The latest arrivals',
    seoTitle: 'New arrivals in kidswear',
    seoDescription: 'The newest kids styles from Waseem Garments for boys, girls and babies, updated every week.',
    intro: 'Fresh from our cutting tables. New styles land every week, in small runs. When a colour is gone, it is usually gone.',
    tone: 'stone',
    match: (p) => p.is_new,
  },
  {
    slug: 'sale',
    name: 'Sale',
    tagline: 'Marked-down favourites',
    seoTitle: 'Sale on kids clothes',
    seoDescription: 'Reduced prices on selected kids clothing. Limited sizes, while stock lasts.',
    intro: 'Selected styles at reduced prices, in limited sizes. Prices shown already include the discount.',
    tone: 'accent',
    match: (p) => Boolean(p.compare_at_price && p.compare_at_price > p.price),
  },
  // Ready for later: these open when 'women' / 'men' are added in store-config.ts.
  {
    slug: 'women',
    name: 'Women',
    tagline: 'Kurtas, co-ords, dresses and coats',
    seoTitle: 'Women’s clothing — kurtas, co-ords & dresses',
    seoDescription: 'Shop women’s lawn co-ords, embroidered kurtas, dresses, wide-leg trousers and winter coats. Cash on delivery across Pakistan.',
    intro:
      'Pieces for real days: lawn co-ords that go from desk to dinner, embroidered kurtas for the wedding season, easy dresses, and coats that layer over everything.',
    tone: 'stone',
    departments: ['women'],
    match: (p) => p.department === 'women' || p.department === 'unisex',
  },
  {
    slug: 'men',
    name: 'Men',
    tagline: 'Kurta shalwar, shirts, chinos and blazers',
    seoTitle: 'Men’s clothing — kurta shalwar, shirts & blazers',
    seoDescription: 'Shop men’s wash & wear kurta shalwar, Oxford and linen shirts, stretch chinos, blazers and hoodies. Delivered across Pakistan.',
    intro:
      'Sharp, low-effort menswear. A kurta shalwar that keeps its press all day, shirts for the office and the weekend, chinos with stretch, and a soft blazer for winter weddings.',
    tone: 'night',
    departments: ['men'],
    match: (p) => p.department === 'men' || p.department === 'unisex',
  },
];

/** A collection is live when at least one of its departments is open (see store-config.ts). */
export const isCollectionOpen = (c: Collection) => !c.departments || c.departments.some(isOpenDepartment);

export const OPEN_COLLECTIONS = COLLECTIONS.filter(isCollectionOpen);

export function getCollection(slug: string): Collection | undefined {
  return OPEN_COLLECTIONS.find((c) => c.slug === slug);
}
