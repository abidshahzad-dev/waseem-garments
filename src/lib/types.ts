/** Who a product is for. "unisex" shows under both Women and Men. */
export type Department = 'women' | 'men' | 'unisex' | 'girls' | 'boys' | 'baby';
export type Season = 'summer' | 'winter' | 'festive' | 'all';

/** Fashion "flat" sketch drawn when a product has no uploaded photo. */
export type GarmentArt =
  | 'tee'
  | 'shirt'
  | 'kurta'
  | 'dress'
  | 'frock'
  | 'trousers'
  | 'shorts'
  | 'hoodie'
  | 'sweater'
  | 'coat'
  | 'blazer'
  | 'romper'
  | 'set';

export const GARMENT_ARTS: GarmentArt[] = ['tee', 'shirt', 'kurta', 'dress', 'frock', 'trousers', 'shorts', 'hoodie', 'sweater', 'coat', 'blazer', 'romper', 'set'];
export const DEPARTMENTS: { value: Department; label: string }[] = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'unisex', label: 'Unisex' },
  { value: 'girls', label: 'Girls' },
  { value: 'boys', label: 'Boys' },
  { value: 'baby', label: 'Baby' },
];
export const SEASONS: { value: Season; label: string }[] = [
  { value: 'summer', label: 'Summer' },
  { value: 'winter', label: 'Winter' },
  { value: 'festive', label: 'Festive' },
  { value: 'all', label: 'All season' },
];

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  color: string | null;
  sort_order: number;
}

export interface Variant {
  id: string;
  product_id: string;
  size: string;
  color: string;
  color_hex: string;
  sku: string | null;
  price: number | null;
  stock: number;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  department: Department;
  season: Season;
  age_group: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  fabric: string | null;
  care: string | null;
  tags: string[];
  art: GarmentArt;
  is_featured: boolean;
  is_new: boolean;
  is_active: boolean;
  created_at: string;
  category?: Category | null;
  variants: Variant[];
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author: string | null;
  tags: string[];
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  size: string | null;
  color: string | null;
  image_url: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string | null;
  notes: string | null;
  payment_method: 'cod' | 'bank_transfer';
  payment_status: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  total: number;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface SiteSettings {
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  /** Home page slider — up to three full-width slides. A slide with no title is skipped. */
  slide1Image: string;
  slide1Title: string;
  slide1Text: string;
  slide1Button: string;
  slide1Link: string;
  slide2Image: string;
  slide2Title: string;
  slide2Text: string;
  slide2Button: string;
  slide2Link: string;
  slide3Image: string;
  slide3Title: string;
  slide3Text: string;
  slide3Button: string;
  slide3Link: string;
  aboutTitle: string;
  aboutText: string;
  storyImage: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  shippingFee: number;
  freeShippingOver: number;
  bankDetails: string;
  currency: string;

  /** Size presets for the product form, one per line: "Name: size, size, size". */
  sizePresets: string;

  /** Home page sections (text and photos). Empty photo fields use the sample photos. */
  newInTitle: string;
  newInText: string;
  deptBoysImage: string;
  deptBoysText: string;
  deptGirlsImage: string;
  deptGirlsText: string;
  deptBabyImage: string;
  deptBabyText: string;
  deptWomenImage: string;
  deptWomenText: string;
  deptMenImage: string;
  deptMenText: string;
  boysEyebrow: string;
  boysTitle: string;
  boysText: string;
  boysImage: string;
  boysButton: string;
  boysAge1Label: string;
  boysAge1Text: string;
  boysAge1Size: string;
  boysAge2Label: string;
  boysAge2Text: string;
  boysAge2Size: string;
  boysAge3Label: string;
  boysAge3Text: string;
  boysAge3Size: string;
  categoriesTitle: string;
  winterTitle: string;
  winterText: string;
  winterImage: string;
  winterLink: string;
  summerTitle: string;
  summerText: string;
  summerImage: string;
  summerLink: string;
  festiveEyebrow: string;
  festiveTitle: string;
  festiveText: string;
  festiveButton: string;
  festiveLink: string;
  festiveImage: string;
  journalText: string;
  service1Title: string;
  service1Text: string;
  service2Title: string;
  service2Text: string;
  service3Title: string;
  service3Text: string;
  service4Title: string;
  service4Text: string;

  /** Menu and footer. */
  menuBoysImage: string;
  menuGirlsImage: string;
  menuBabyImage: string;
  footerNewsletterText: string;
  footerPaymentNote: string;

  /** Info pages. Empty = the built-in text. Written in the same simple format as blog posts. */
  pageShipping: string;
  pageTerms: string;
  pagePrivacy: string;
  /** FAQs: blocks separated by an empty line; the first line is the question. */
  faqText: string;
}

export interface CartLine {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  image: string | null;
  art: GarmentArt;
  quantity: number;
  maxStock: number;
}

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  art: GarmentArt;
  colorHex: string;
}
