import type { SiteSettings } from './types';
import { BRAND_PHOTOS } from './stock-photos';

/** Default site text. Every field can be changed from Dashboard -> Site settings. */
export const DEFAULT_SETTINGS: SiteSettings = {
  announcement: 'Free delivery on orders over Rs 5,000 · Cash on delivery across Pakistan · 7-day size exchange · Kidswear for ages 0–12',
  heroEyebrow: 'Kidswear made in Pakistan',
  heroTitle: 'Little outfits, made to keep up.',
  heroSubtitle:
    'Clothes for boys, girls and babies from newborn to 12 years: kurta shalwar and waistcoats for Eid, frocks and kurtis for summer, and warm layers for winter. Soft fabrics, strong seams, designed and stitched in Pakistan.',
  heroImage: '',
  slide1Image: BRAND_PHOTOS.slideWinter,
  slide1Title: 'Winter ’26 for kids',
  slide1Text: 'Puffer jackets, fleece hoodies and soft knits for cold school mornings.',
  slide1Button: 'Shop winter',
  slide1Link: '/collections/winter',
  slide2Image: BRAND_PHOTOS.slideFestive,
  slide2Title: 'The Eid Edit',
  slide2Text: 'Kurta shalwar, waistcoat sets and gharara suits for boys, girls and babies.',
  slide2Button: 'Shop Eid wear',
  slide2Link: '/collections/festive',
  slide3Image: BRAND_PHOTOS.slideBoys,
  slide3Title: 'New In: Boys 2–12',
  slide3Text: 'Polos, Oxford shirts, adjustable jeans and kurta shalwar. New styles every week.',
  slide3Button: 'Shop boys',
  slide3Link: '/collections/boys',
  aboutTitle: 'A family workshop, making clothes for children.',
  aboutText:
    'Waseem Garments started at a single cutting table, making clothes for children in our neighbourhood. Parents kept coming back because the clothes lasted: seams that held, colours that stayed and sizes that grew with their kids.\n\nToday we design and stitch kidswear for boys, girls and babies from newborn to 12 years: kurta shalwar and waistcoats for Eid, everyday shirts and polos, frocks and kurtis, and warm layers for winter. We still cut in small runs, check every seam by hand and choose fabrics for how they feel in our weather.\n\nOur promise is simple: clothes that children are happy to wear and parents are happy to buy.',
  storyImage: '',
  phone: '+92 349 5149924',
  whatsapp: '+92 349 5149924',
  email: 'saidumar8438@gmail.com',
  address: 'Shop 12, Main Bazaar, Faisalabad, Pakistan',
  openingHours: 'Mon – Sat, 10:00 am – 9:00 pm',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  tiktok: 'https://tiktok.com/',
  shippingFee: 250,
  freeShippingOver: 5000,
  bankDetails: 'Bank: Meezan Bank\nAccount title: Waseem Garments\nAccount no: 0000 0000 0000 0000\nSend the receipt on WhatsApp with your order number.',
  currency: 'Rs',

  sizePresets: [
    'Kids 2–12: 2Y, 3Y, 4Y, 5Y, 6Y, 8Y, 10Y, 12Y',
    'Kids S–XXL with age: XS (2-3Y), S (4-5Y), M (6-7Y), L (8-9Y), XL (10-11Y), XXL (12-13Y)',
    'Kids S–XXL: XS, S, M, L, XL, XXL',
    'Big kids: 6Y, 8Y, 10Y, 12Y, 14Y',
    'Toddler: 6-12M, 12-18M, 18-24M, 2Y, 3Y',
    'Baby: 0-3M, 3-6M, 6-12M, 12-18M, 18-24M',
    'Women: XS, S, M, L, XL',
    'Men: S, M, L, XL, XXL',
    'Waist (in): 28, 30, 32, 34, 36',
  ].join('\n'),

  newInTitle: 'New arrivals',
  newInText: 'Fresh from our cutting tables. New styles every week, in small runs.',
  deptBoysImage: '',
  deptBoysText: 'Kurta shalwar, shirts, jeans & jackets · 2–12 years',
  deptGirlsImage: '',
  deptGirlsText: 'Kurtis, frocks, gharara sets & knits · 2–12 years',
  deptBabyImage: '',
  deptBabyText: 'First kurtas, rompers & knits · 0–24 months',
  deptWomenImage: '',
  deptWomenText: 'Co-ords, kurtas, dresses & coats',
  deptMenImage: '',
  deptMenText: 'Kurta shalwar, shirts & blazers',
  boysEyebrow: 'The boys shop · 2–12 years',
  boysTitle: 'Everything for boys under 12',
  boysText:
    'From Eid kurta shalwar and waistcoat sets to school-day polos, adjustable-waist jeans and warm puffers. Cut for how boys actually move: knees reinforced, collars soft, waists that stay up.',
  boysImage: '',
  boysButton: 'Shop all boys',
  boysAge1Label: '2–4 years',
  boysAge1Text: 'Soft waists, easy snaps, room to grow',
  boysAge1Size: '3Y',
  boysAge2Label: '5–8 years',
  boysAge2Text: 'Matching-Abbu kurtas, polos & jeans',
  boysAge2Size: '6Y',
  boysAge3Label: '9–12 years',
  boysAge3Text: 'Sharper cuts, Oxford shirts & puffers',
  boysAge3Size: '10Y',
  categoriesTitle: 'Shop by category',
  winterTitle: 'Winter edit',
  winterText: 'Puffers, fleece hoodies, soft knits and khaddar.',
  winterImage: '',
  winterLink: '/collections/winter',
  summerTitle: 'Summer edit',
  summerText: 'Lawn kurtis, cotton kurta pajama, polos and shorts.',
  summerImage: '',
  summerLink: '/collections/summer',
  festiveEyebrow: 'Eid · Mehndi · Wedding season',
  festiveTitle: 'The Eid edit',
  festiveText:
    'Kurta shalwar and waistcoat sets for boys, gharara suits and festive frocks for girls, and soft first-Eid kurtas for babies. Matching outfits for brothers and sisters, lined so they stay comfortable all day.',
  festiveButton: 'Shop Eid wear',
  festiveLink: '/collections/festive',
  festiveImage: '',
  journalText: 'Eid outfit guides, sizing tips and how to dress kids for every season.',
  service1Title: 'Cash on delivery',
  service1Text: 'Pay when it arrives, anywhere in Pakistan.',
  service2Title: 'Nationwide delivery',
  service2Text: 'Free over {free}. 2–5 working days.',
  service3Title: '7-day exchange',
  service3Text: 'Wrong size? Swap it within a week.',
  service4Title: 'Help on WhatsApp',
  service4Text: '{hours}',

  menuBoysImage: '',
  menuGirlsImage: '',
  menuBabyImage: '',
  footerNewsletterText: 'New drops, restocks and the occasional members-only price. One email a week at most.',
  footerPaymentNote: 'Cash on delivery · Bank transfer · 7-day exchange',

  pageShipping: '',
  pageTerms: '',
  pagePrivacy: '',
  faqText: '',
};

/** Photo fields: left empty, they show the sample photo instead. */
export const PHOTO_FALLBACKS: Partial<Record<keyof SiteSettings, string>> = {
  deptBoysImage: BRAND_PHOTOS.deptBoys,
  deptGirlsImage: BRAND_PHOTOS.deptGirls,
  deptBabyImage: BRAND_PHOTOS.deptBaby,
  deptWomenImage: BRAND_PHOTOS.deptWomen,
  deptMenImage: BRAND_PHOTOS.deptMen,
  boysImage: BRAND_PHOTOS.boysSpotlight,
  winterImage: BRAND_PHOTOS.seasonWinter,
  summerImage: BRAND_PHOTOS.seasonSummer,
  festiveImage: BRAND_PHOTOS.festive,
  menuBoysImage: BRAND_PHOTOS.menuBoys,
  menuGirlsImage: BRAND_PHOTOS.menuGirls,
  menuBabyImage: BRAND_PHOTOS.menuBaby,
  storyImage: BRAND_PHOTOS.story,
};

/** The photo to show for a photo field: the uploaded one, or the sample photo. */
export function photo(settings: SiteSettings, key: keyof SiteSettings): string {
  return String(settings[key] || PHOTO_FALLBACKS[key] || '');
}

/** Fields that may be saved empty on purpose (to hide something or use the built-in text). */
const MAY_BE_EMPTY = new Set<keyof SiteSettings>([
  'slide1Title', 'slide2Title', 'slide3Title', 'slide1Text', 'slide2Text', 'slide3Text', 'slide1Button', 'slide2Button', 'slide3Button',
  'heroImage', 'storyImage', 'instagram', 'facebook', 'tiktok', 'announcement', 'heroEyebrow', 'heroSubtitle',
  'pageShipping', 'pageTerms', 'pagePrivacy', 'faqText', 'footerPaymentNote', 'journalText', 'newInText', 'boysEyebrow', 'festiveEyebrow',
  ...(Object.keys(PHOTO_FALLBACKS) as (keyof SiteSettings)[]),
]);

export function mergeSettings(data: Partial<SiteSettings> | null | undefined): SiteSettings {
  const merged = { ...DEFAULT_SETTINGS };
  if (!data) return merged;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[]) {
    const value = data[key];
    if (value === undefined || value === null) continue;
    // An empty field keeps the default, except fields that are allowed to be cleared.
    if (value === '' && !MAY_BE_EMPTY.has(key)) continue;
    if (typeof DEFAULT_SETTINGS[key] === 'number') {
      const n = Number(value);
      if (Number.isFinite(n)) (merged[key] as number) = n;
    } else {
      (merged[key] as string) = String(value);
    }
  }
  return merged;
}
