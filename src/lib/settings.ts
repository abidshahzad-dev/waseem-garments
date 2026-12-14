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
};

export function mergeSettings(data: Partial<SiteSettings> | null | undefined): SiteSettings {
  const merged = { ...DEFAULT_SETTINGS };
  if (!data) return merged;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[]) {
    const value = data[key];
    if (value === undefined || value === null || value === '') continue;
    if (typeof DEFAULT_SETTINGS[key] === 'number') {
      const n = Number(value);
      if (Number.isFinite(n)) (merged[key] as number) = n;
    } else {
      (merged[key] as string) = String(value);
    }
  }
  return merged;
}
