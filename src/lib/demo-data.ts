import type { Category, Department, GarmentArt, Post, Product, Season, Variant } from './types';
import { CATEGORY_PHOTOS, POST_PHOTOS, PRODUCT_PHOTOS, unsplash } from './stock-photos';

/**
 * Demo kidswear catalogue (boys, girls and baby) — all copy is original, written for Waseem Garments.
 * Used when Supabase is not configured, and imported into Supabase by
 * Dashboard -> Site settings -> "Import demo content".
 */

const pad = (n: number, len: number) => String(n).padStart(len, '0');
const uid = (kind: number, a: number, b = 0) => `${kind}0000000-0000-4000-8${pad(a, 3)}-${pad(b, 12)}`;
const created = (daysAgo: number) => new Date(Date.UTC(2026, 11, 10) - daysAgo * 86_400_000).toISOString();

export const DEMO_CATEGORIES: Category[] = [
  { id: uid(1, 1), name: 'Eastern Wear', slug: 'eastern', description: 'Kurta shalwar, waistcoat sets, kurtis and gharara suits for Eid, weddings and every day.', image_url: unsplash(CATEGORY_PHOTOS['eastern'], 600), color: '#E9D8C4', sort_order: 1 },
  { id: uid(1, 2), name: 'Shirts & Polos', slug: 'shirts-polos', description: 'Oxford shirts, casual checks and pique polos for school days and weekends.', image_url: unsplash(CATEGORY_PHOTOS['shirts-polos'], 600), color: '#D6E0F5', sort_order: 2 },
  { id: uid(1, 3), name: 'T-shirts', slug: 't-shirts', description: 'Soft combed-cotton tees in prints, stripes and plain colours.', image_url: unsplash(CATEGORY_PHOTOS['t-shirts'], 600), color: '#FBE7C6', sort_order: 3 },
  { id: uid(1, 4), name: 'Jeans & Shorts', slug: 'jeans-trousers', description: 'Jeans with adjustable waists, cargo shorts and pull-on trousers.', image_url: unsplash(CATEGORY_PHOTOS['jeans-trousers'], 600), color: '#C9D4E6', sort_order: 4 },
  { id: uid(1, 5), name: 'Frocks & Dresses', slug: 'frocks', description: 'Tiered cotton frocks and festive dresses for girls.', image_url: unsplash(CATEGORY_PHOTOS['frocks'], 600), color: '#F3D9DF', sort_order: 5 },
  { id: uid(1, 6), name: 'Co-ords & Sets', slug: 'co-ords', description: 'Matching shirt-and-shorts and top-and-bottom sets: one choice, whole outfit.', image_url: unsplash(CATEGORY_PHOTOS['co-ords'], 600), color: '#DCE7DD', sort_order: 6 },
  { id: uid(1, 7), name: 'Jackets & Hoodies', slug: 'jackets-hoodies', description: 'Puffer jackets and brushed fleece hoodies for cold mornings.', image_url: unsplash(CATEGORY_PHOTOS['jackets-hoodies'], 600), color: '#D3D6DE', sort_order: 7 },
  { id: uid(1, 8), name: 'Sweaters & Knits', slug: 'sweaters', description: 'Soft knits, cardigans, caps and mufflers for winter.', image_url: unsplash(CATEGORY_PHOTOS['sweaters'], 600), color: '#E8DCEF', sort_order: 8 },
  { id: uid(1, 9), name: 'Babywear', slug: 'babywear', description: 'Gentle cotton essentials and first kurta sets for 0–24 months.', image_url: unsplash(CATEGORY_PHOTOS['babywear'], 600), color: '#FBE7C6', sort_order: 9 },
];

interface Spec {
  name: string;
  slug: string;
  cat: number;
  dept: Department;
  season: Season;
  age: string;
  price: number;
  compare?: number;
  art: GarmentArt;
  colors: [string, string][];
  sizes: string[];
  short: string;
  description: string;
  fabric: string;
  care: string;
  tags: string[];
  featured?: boolean;
  isNew?: boolean;
  days: number;
}

const KIDS = ['2Y', '3Y', '4Y', '5Y', '6Y', '8Y', '10Y', '12Y'];
const KIDS_OLDER = ['4Y', '5Y', '6Y', '8Y', '10Y', '12Y'];
const TODDLER = ['6-12M', '12-18M', '18-24M', '2Y', '3Y'];
const BABY = ['0-3M', '3-6M', '6-12M', '12-18M', '18-24M'];
const COTTON_CARE = 'Machine wash cold with similar colours. Do not bleach. Dry in shade. Warm iron on the reverse.';
const DELICATE_CARE = 'Hand wash in cold water or dry clean. Do not wring. Dry flat in shade. Iron on the reverse, avoiding embroidery.';
const KNIT_CARE = 'Hand wash cold or use the wool cycle. Dry flat in shade, never on a hanger. Do not tumble dry.';
const BABY_CARE = 'Wash before first wear. Machine wash at 30°C with a mild, fragrance-free detergent. Dry in shade.';

const SPECS: Spec[] = [
  // ------------------------------------------------------------- boys (2–12 years)
  {
    name: 'Boys Cotton Kurta Shalwar', slug: 'boys-cotton-kurta-shalwar', cat: 1, dept: 'boys', season: 'summer', age: '2–12 years',
    price: 2950, compare: 3450, art: 'kurta', colors: [['White', '#F4F2EC'], ['Sky Blue', '#A9C6E3'], ['Mint', '#A9D6C2']], sizes: KIDS,
    short: 'A soft, breathable cotton kurta shalwar for Jummah, guests and hot afternoons.',
    description: 'Cut from soft cotton that breathes in the heat, with a band collar that does not scratch, a neat front placket and side pockets for small treasures. The shalwar has a covered elastic waist with a drawstring, so it stays up through running and playing, and younger boys can manage it on their own.',
    fabric: '100% cotton', care: COTTON_CARE, tags: ['boys', 'kurta shalwar', 'jummah', 'summer'], featured: true, days: 1,
  },
  {
    name: 'Boys Kurta Shalwar & Waistcoat Set', slug: 'boys-kurta-shalwar-waistcoat-set', cat: 1, dept: 'boys', season: 'festive', age: '2–12 years',
    price: 5450, art: 'kurta', colors: [['Ivory / Maroon', '#7A1F3D'], ['White / Black', '#20263A'], ['Mint / Bottle Green', '#2F5D50']], sizes: KIDS,
    short: 'Three pieces, one sharp Eid look: kurta, shalwar and a lined waistcoat.',
    description: 'The outfit every family photo needs. A crisp kurta and shalwar in a cotton blend that holds its shape, topped with a fully lined waistcoat in a textured jacquard. The waistcoat has real buttons and a small chest pocket, just like the grown-up version, and the kurta collar is soft enough to wear from Eid prayers to the last visit of the day.',
    fabric: 'Kurta & shalwar: cotton blend. Waistcoat: jacquard with cotton lining', care: DELICATE_CARE, tags: ['boys', 'eid', 'waistcoat', 'wedding'], featured: true, isNew: true, days: 2,
  },
  {
    name: 'Boys Khaddar Kurta Shalwar', slug: 'boys-khaddar-kurta-shalwar', cat: 1, dept: 'boys', season: 'winter', age: '2–12 years',
    price: 3650, art: 'kurta', colors: [['Chocolate', '#5A3A2A'], ['Charcoal', '#3A3D44'], ['Camel', '#B8916A']], sizes: KIDS,
    short: 'Warm, textured khaddar for winter weddings and cold Fridays.',
    description: 'Khaddar is the classic winter fabric for a reason: it is warm, it has a handwoven texture and it gets softer with every wash. This set has a slightly longer kurta, cuffed sleeves and a full shalwar with a drawstring and elastic waist. Layer a sweater underneath on the coldest days.',
    fabric: 'Cotton khaddar', care: COTTON_CARE, tags: ['boys', 'khaddar', 'winter', 'kurta shalwar'], days: 9,
  },
  {
    name: 'Boys Embroidered Prince Coat Set', slug: 'boys-embroidered-prince-coat-set', cat: 1, dept: 'boys', season: 'festive', age: '2–10 years',
    price: 7950, compare: 8950, art: 'coat', colors: [['Bottle Green', '#2F5D50'], ['Off White', '#EFE6D6']], sizes: ['2Y', '3Y', '4Y', '5Y', '6Y', '8Y', '10Y'],
    short: 'A little prince coat with tonal embroidery, worn over a kurta and churidar.',
    description: 'For barat, valima and Eid ul Adha. The prince coat is fully lined, with a standing collar, tonal thread work down the front and covered buttons. It comes with a plain cotton kurta and a soft churidar with an elastic waist, so it is as comfortable as it is smart.',
    fabric: 'Coat: textured raw-silk look with cotton lining. Kurta & churidar: cotton', care: DELICATE_CARE, tags: ['boys', 'wedding', 'prince coat', 'festive'], featured: true, days: 5,
  },
  {
    name: 'Boys Oxford Button-Down Shirt', slug: 'boys-oxford-shirt', cat: 2, dept: 'boys', season: 'all', age: '4–12 years',
    price: 2250, art: 'shirt', colors: [['White', '#F4F2EC'], ['Light Blue', '#B7CBE4']], sizes: KIDS_OLDER,
    short: 'A proper Oxford shirt for school functions, weddings and photo day.',
    description: 'A soft cotton Oxford with a button-down collar, a back pleat for room to move and a curved hem that stays tucked in. Wear it with chinos for school events or with jeans on the weekend. It irons easily and keeps its colour wash after wash.',
    fabric: '100% cotton Oxford', care: COTTON_CARE, tags: ['boys', 'shirt', 'school', 'formal'], days: 12,
  },
  {
    name: 'Boys Check Casual Shirt', slug: 'boys-check-casual-shirt', cat: 2, dept: 'boys', season: 'all', age: '4–12 years',
    price: 1950, art: 'shirt', colors: [['Brown Check', '#8A6142'], ['Grey Check', '#8C9098']], sizes: KIDS_OLDER,
    short: 'A brushed-cotton check shirt that works open over a tee or buttoned up.',
    description: 'Soft, lightly brushed cotton in a small check, with a chest pocket and roll-up sleeve tabs. Wear it buttoned for a family dinner or open over a tee for the park.',
    fabric: '100% brushed cotton', care: COTTON_CARE, tags: ['boys', 'shirt', 'casual'], days: 14,
  },
  {
    name: 'Boys Pique Polo', slug: 'boys-pique-polo', cat: 2, dept: 'boys', season: 'summer', age: '2–12 years',
    price: 1450, art: 'tee', colors: [['Navy', '#20263A'], ['Royal Blue', '#2E5AA8'], ['White', '#F4F2EC']], sizes: KIDS,
    short: 'A breathable cotton pique polo with a collar that stays flat.',
    description: 'Our everyday polo in airy cotton pique, with a two-button placket, a ribbed collar that keeps its shape and split side vents so it sits neatly over shorts or jeans. Tough enough for the playground, neat enough for tuition.',
    fabric: '100% cotton pique, 200 gsm', care: COTTON_CARE, tags: ['boys', 'polo', 'summer', 'school'], isNew: true, days: 3,
  },
  {
    name: 'Boys Printed Graphic Tee', slug: 'boys-graphic-tee', cat: 3, dept: 'boys', season: 'summer', age: '2–12 years',
    price: 990, compare: 1250, art: 'tee', colors: [['Sunshine', '#F2C14E'], ['Coral', '#E8796B']], sizes: KIDS,
    short: 'A soft tee with our own playful print, made to survive the washing machine.',
    description: 'Combed cotton jersey with a print drawn by our in-house team, screen-printed with soft inks that do not crack. The neck is taped so it keeps its shape, and there is no scratchy label inside.',
    fabric: '100% combed cotton jersey, 180 gsm', care: COTTON_CARE, tags: ['boys', 'tee', 'summer'], days: 6,
  },
  {
    name: 'Boys Striped Crew Tee', slug: 'boys-striped-crew-tee', cat: 3, dept: 'boys', season: 'all', age: '2–12 years',
    price: 1150, art: 'tee', colors: [['Black / White', '#222222'], ['Navy / Yellow', '#20263A']], sizes: KIDS,
    short: 'A classic striped tee that goes with every pair of shorts and jeans.',
    description: 'Yarn-dyed stripes, so the colour is in the fabric itself and will not fade. A slightly heavier cotton that hangs well and lasts through a season of hand-me-downs.',
    fabric: '100% cotton jersey, 200 gsm', care: COTTON_CARE, tags: ['boys', 'tee', 'basics'], days: 16,
  },
  {
    name: 'Boys Printed Camp Shirt & Shorts Set', slug: 'boys-printed-camp-shirt-shorts-set', cat: 6, dept: 'boys', season: 'summer', age: '2–10 years',
    price: 2650, art: 'set', colors: [['Ivory Floral', '#EFE6D6'], ['Grey Leaf', '#9AA0A6']], sizes: ['2Y', '3Y', '4Y', '5Y', '6Y', '8Y', '10Y'],
    short: 'A relaxed camp-collar shirt with matching pull-on shorts.',
    description: 'A holiday outfit in one go. The shirt has an open camp collar and a boxy fit, and the shorts have an elastic waist with a drawstring and two side pockets. Light cotton-viscose keeps him cool on the hottest days.',
    fabric: '70% cotton, 30% viscose', care: COTTON_CARE, tags: ['boys', 'co-ord', 'summer', 'holiday'], isNew: true, days: 4,
  },
  {
    name: 'Boys Adjustable-Waist Jeans', slug: 'boys-adjustable-waist-jeans', cat: 4, dept: 'boys', season: 'all', age: '2–12 years',
    price: 2450, art: 'trousers', colors: [['Mid Wash', '#5C7BA6'], ['Dark Wash', '#2C3E5C']], sizes: KIDS,
    short: 'Stretch denim with an inside button-elastic so they fit now and later.',
    description: 'A slim-straight jean in soft stretch denim with reinforced knees. The inside adjustable elastic tightens the waist for slim boys and lets out as he grows, so one pair lasts longer.',
    fabric: '98% cotton, 2% elastane denim', care: 'Wash inside out in cold water with dark colours. Dry in shade.', tags: ['boys', 'jeans', 'school'], days: 10,
  },
  {
    name: 'Boys Cotton Cargo Shorts', slug: 'boys-cotton-cargo-shorts', cat: 4, dept: 'boys', season: 'summer', age: '2–12 years',
    price: 1350, art: 'shorts', colors: [['Khaki', '#B9A27A'], ['Olive', '#6B7451'], ['Navy', '#20263A']], sizes: KIDS,
    short: 'Pull-on cargo shorts with pockets big enough for everything.',
    description: 'Cotton twill with a soft elastic waist and drawstring, two side pockets, two cargo pockets and a back pocket. Knee-length and roomy, for summer holidays and running around.',
    fabric: '100% cotton twill', care: COTTON_CARE, tags: ['boys', 'shorts', 'summer'], days: 8,
  },
  {
    name: 'Boys Quilted Puffer Jacket', slug: 'boys-quilted-puffer-jacket', cat: 7, dept: 'boys', season: 'winter', age: '2–12 years',
    price: 4950, compare: 5950, art: 'coat', colors: [['Black', '#1E1E1E'], ['Navy', '#20263A'], ['Olive', '#5B6346']], sizes: KIDS,
    short: 'A light, warm puffer with a fixed hood and a chin guard on the zip.',
    description: 'Filled with light, warm wadding and finished with a water-resistant shell for drizzly school mornings. The hood is fixed so it never gets lost, the cuffs are elasticated to keep the cold out, and a fabric guard at the top of the zip protects little chins.',
    fabric: 'Shell: polyester with water-resistant finish. Filling: polyester wadding', care: 'Machine wash cold on a gentle cycle. Do not iron. Dry flat in shade.', tags: ['boys', 'jacket', 'winter', 'school'], featured: true, days: 2,
  },
  {
    name: 'Boys Fleece Pullover Hoodie', slug: 'boys-fleece-pullover-hoodie', cat: 7, dept: 'boys', season: 'winter', age: '2–12 years',
    price: 2650, art: 'hoodie', colors: [['Grey Melange', '#9A9DA3'], ['Red Check', '#A63A3A']], sizes: KIDS,
    short: 'Brushed-inside fleece with a roomy kangaroo pocket.',
    description: 'Soft, warm and easy to pull on. The inside is brushed for warmth, the hood is lined, and the ribbed cuffs and hem keep out the cold. No zip and no drawcords, so it is safe for little ones too.',
    fabric: '80% cotton, 20% polyester fleece', care: COTTON_CARE, tags: ['boys', 'hoodie', 'winter'], days: 7,
  },
  {
    name: 'Boys Striped Knit Sweater', slug: 'boys-striped-knit-sweater', cat: 8, dept: 'boys', season: 'winter', age: '2–12 years',
    price: 2350, art: 'sweater', colors: [['Brown / Cream', '#7A5A44'], ['Navy / Teal', '#20263A']], sizes: KIDS,
    short: 'A soft acrylic-wool sweater that layers over shirts and under jackets.',
    description: 'A crew-neck sweater in a soft, non-itchy acrylic and wool blend, with classic stripes and ribbed trims. Thin enough to go under a school blazer or puffer, warm enough on its own indoors.',
    fabric: '80% acrylic, 20% wool', care: KNIT_CARE, tags: ['boys', 'sweater', 'winter', 'school'], days: 11,
  },
  {
    name: 'Boys Knitted Cap & Muffler Set', slug: 'boys-knitted-cap-muffler-set', cat: 8, dept: 'boys', season: 'winter', age: '2–12 years',
    price: 1250, art: 'sweater', colors: [['Red / Navy', '#A63A3A'], ['Grey / Black', '#6E7177']], sizes: ['2-5Y', '6-12Y'],
    short: 'A warm cap and long muffler for northern trips and foggy mornings.',
    description: 'A double-layer knitted cap with a turn-up brim and a long, soft muffler with fringed ends. Perfect for trips up north, or for foggy winter school runs in Punjab.',
    fabric: '100% acrylic knit', care: KNIT_CARE, tags: ['boys', 'winter', 'accessories', 'gift'], days: 15,
  },

  // ------------------------------------------------------------- girls (2–12 years)
  {
    name: 'Girls Printed Lawn Kurti & Shalwar', slug: 'girls-printed-lawn-kurti-shalwar', cat: 1, dept: 'girls', season: 'summer', age: '2–12 years',
    price: 2850, compare: 3250, art: 'kurta', colors: [['Mustard Floral', '#D8A63A'], ['Pink Floral', '#E7A3B5']], sizes: KIDS,
    short: 'A breezy printed lawn kurti with a matching shalwar, made for summer.',
    description: 'Fine, breathable lawn in a floral print drawn by our team. The kurti has a round neck with a small keyhole button at the back, three-quarter sleeves and a straight hem with side slits for running. The matching shalwar has a soft elastic waist.',
    fabric: '100% cotton lawn', care: COTTON_CARE, tags: ['girls', 'lawn', 'summer', 'shalwar kameez'], featured: true, isNew: true, days: 1,
  },
  {
    name: 'Girls Block-Print Kurti & Tights', slug: 'girls-block-print-kurti-tights', cat: 1, dept: 'girls', season: 'all', age: '2–12 years',
    price: 2450, art: 'kurta', colors: [['Rust Print', '#C46A3A'], ['Indigo Print', '#3B4F8C']], sizes: KIDS,
    short: 'An everyday cotton kurti with stretch tights for school, play and visits.',
    description: 'A block-inspired print on soft cotton cambric, with a flared hem that twirls nicely. It comes with black stretch-cotton tights that do not bag at the knees, so it is easy to wear all day.',
    fabric: 'Kurti: cotton cambric. Tights: 95% cotton, 5% elastane', care: COTTON_CARE, tags: ['girls', 'kurti', 'everyday'], days: 6,
  },
  {
    name: 'Girls Embroidered Gharara Set', slug: 'girls-embroidered-gharara-set', cat: 1, dept: 'girls', season: 'festive', age: '2–12 years',
    price: 6450, compare: 7250, art: 'set', colors: [['Pink / Mustard', '#E7A3B5'], ['Sea Green / Gold', '#4E9C8E']], sizes: KIDS,
    short: 'A short embroidered kameez, flared gharara and a light dupatta for Eid and mehndi.',
    description: 'Three festive pieces that are actually comfortable. The kameez has thread and sequin work at the neckline and is fully lined in soft cotton, the gharara has a covered elastic waist, and the dupatta is light chiffon with a lace border so it stays on little shoulders.',
    fabric: 'Kameez & gharara: cotton silk with cotton lining. Dupatta: chiffon', care: DELICATE_CARE, tags: ['girls', 'eid', 'gharara', 'wedding'], featured: true, days: 3,
  },
  {
    name: 'Girls Tiered Cotton Frock', slug: 'girls-tiered-cotton-frock', cat: 5, dept: 'girls', season: 'summer', age: '2–12 years',
    price: 2650, art: 'frock', colors: [['Green Polka', '#5E9E6B'], ['Blush', '#F0B8C4']], sizes: KIDS,
    short: 'A twirl-ready tiered frock with flutter sleeves and a soft cotton lining.',
    description: 'Three gathered tiers, flutter sleeves and buttons at the back so it goes on easily. Lined in soft cotton so nothing scratches on hot afternoons.',
    fabric: '100% cotton voile, cotton lining', care: COTTON_CARE, tags: ['girls', 'frock', 'summer', 'party'], days: 7,
  },
  {
    name: 'Girls Festive Frock with Dupatta', slug: 'girls-festive-frock-dupatta', cat: 5, dept: 'girls', season: 'festive', age: '2–12 years',
    price: 4950, art: 'dress', colors: [['Teal Floral', '#3E8C8A'], ['Ivory Floral', '#EFE6D6']], sizes: KIDS,
    short: 'A long printed frock with a matching dupatta and lace trims.',
    description: 'An ankle-length frock with a fitted bodice and a full, flowing skirt, finished with lace at the hem and cuffs. The matching dupatta completes the look for Eid, mehndi and family dinners.',
    fabric: 'Printed cotton silk, cotton lining. Dupatta: chiffon', care: DELICATE_CARE, tags: ['girls', 'frock', 'eid', 'festive'], isNew: true, days: 4,
  },
  {
    name: 'Girls Shalwar Kameez with Dupatta', slug: 'girls-shalwar-kameez-dupatta', cat: 1, dept: 'girls', season: 'summer', age: '2–12 years',
    price: 3250, art: 'kurta', colors: [['Lemon', '#F2D46B'], ['Lilac', '#C3B1DC']], sizes: KIDS,
    short: 'A sweet three-piece cotton suit in a solid colour with a printed dupatta.',
    description: 'A solid cotton kameez with a pin-tuck yoke and a matching shalwar, paired with a light printed dupatta. A simple, pretty outfit for guests, Jummah and summer visits.',
    fabric: 'Kameez & shalwar: cotton. Dupatta: printed voile', care: COTTON_CARE, tags: ['girls', 'shalwar kameez', 'summer'], days: 9,
  },
  {
    name: 'Girls Cable-Knit Cardigan', slug: 'girls-cable-knit-cardigan', cat: 8, dept: 'girls', season: 'winter', age: '2–12 years',
    price: 2550, art: 'sweater', colors: [['Cherry Red', '#B42B35'], ['Cream', '#F3EAD7']], sizes: KIDS,
    short: 'A cosy cable-knit cardigan that goes over frocks and kurtis.',
    description: 'A soft acrylic-wool cardigan with a cable pattern down the front, pearl-look buttons and ribbed trims. It is long enough to cover the back on cold days and fits nicely over kurtis and frocks.',
    fabric: '80% acrylic, 20% wool', care: KNIT_CARE, tags: ['girls', 'cardigan', 'winter'], featured: true, days: 5,
  },
  {
    name: 'Girls Khaddar Suit with Shawl', slug: 'girls-khaddar-suit-shawl', cat: 1, dept: 'girls', season: 'winter', age: '4–12 years',
    price: 4250, art: 'set', colors: [['Maroon / Mustard', '#7A1F3D'], ['Teal / Rust', '#2F6F73']], sizes: KIDS_OLDER,
    short: 'A warm printed khaddar suit with a soft woven shawl.',
    description: 'Printed khaddar kameez and shalwar for winter, with a soft woven shawl she can wrap around her shoulders or wear over her head. Warm enough for northern visits and winter weddings.',
    fabric: 'Suit: cotton khaddar. Shawl: acrylic-wool blend', care: COTTON_CARE, tags: ['girls', 'khaddar', 'winter', 'shawl'], days: 13,
  },

  // ------------------------------------------------------------- baby (0–24 months)
  {
    name: 'Baby Boy First Kurta Pajama', slug: 'baby-first-kurta-pajama', cat: 9, dept: 'baby', season: 'all', age: '6 months–3 years',
    price: 1950, art: 'kurta', colors: [['Beige Print', '#E3D3B8'], ['White', '#F4F2EC']], sizes: TODDLER,
    short: 'A tiny cotton kurta pajama with snap buttons for easy changes.',
    description: 'The first kurta, made baby-friendly: soft cotton with hidden snaps at the neck instead of fiddly buttons, and a pajama with a gentle elastic waist that fits over a nappy.',
    fabric: '100% cotton', care: BABY_CARE, tags: ['baby', 'kurta', 'aqiqa', 'gift'], featured: true, isNew: true, days: 2,
  },
  {
    name: 'Baby Festive Kurta Set', slug: 'baby-festive-kurta-set', cat: 9, dept: 'baby', season: 'festive', age: '6 months–3 years',
    price: 2750, art: 'kurta', colors: [['Cream / Gold', '#EFE3C8'], ['Mint / Silver', '#BFDCCF']], sizes: TODDLER,
    short: 'A soft lined kurta with a little embroidered collar, for baby’s first Eid.',
    description: 'A festive kurta with fine thread work at the collar, fully lined in cotton so no stitching touches the skin, plus a soft pajama. Photo-ready and comfortable enough for naps.',
    fabric: 'Cotton silk with cotton lining', care: DELICATE_CARE, tags: ['baby', 'eid', 'festive', 'first eid'], days: 4,
  },
  {
    name: 'Baby Winter Waistcoat Set', slug: 'baby-winter-waistcoat-set', cat: 9, dept: 'baby', season: 'winter', age: '6 months–3 years',
    price: 2950, art: 'set', colors: [['Mustard / Brown', '#C9973A'], ['Olive / Cream', '#6B7451']], sizes: TODDLER,
    short: 'A warm kurta shalwar with a quilted waistcoat and a matching cap.',
    description: 'A brushed-cotton kurta shalwar, a lightly quilted waistcoat that keeps the chest warm and a soft knitted cap. Everything is easy to take on and off, so there is no fuss at changing time.',
    fabric: 'Kurta & shalwar: brushed cotton. Waistcoat: cotton with polyester quilting. Cap: acrylic knit', care: BABY_CARE, tags: ['baby', 'winter', 'waistcoat'], days: 8,
  },
  {
    name: 'Baby Knit Sweater & Hat Set', slug: 'baby-knit-sweater-hat-set', cat: 9, dept: 'baby', season: 'winter', age: '0–24 months',
    price: 2150, art: 'sweater', colors: [['Oatmeal', '#D9CBB3'], ['Powder Blue', '#BFD5EE'], ['Rose', '#E8B4BF']], sizes: BABY,
    short: 'A soft knitted sweater and bobble hat, a favourite winter gift.',
    description: 'A button-shoulder sweater that slips easily over the head, with a matching bobble hat that covers the ears. Knitted in a soft, baby-safe yarn.',
    fabric: '100% soft acrylic, baby-safe yarn', care: KNIT_CARE, tags: ['baby', 'winter', 'gift', 'knit'], days: 10,
  },
  {
    name: 'Baby Cotton Snap Romper', slug: 'baby-cotton-snap-romper', cat: 9, dept: 'baby', season: 'all', age: '0–24 months',
    price: 1650, compare: 1950, art: 'romper', colors: [['Cream', '#F3EAD7'], ['Sage', '#B8CBB4'], ['Sky', '#BFD5EE']], sizes: BABY,
    short: 'An easy-change romper with nickel-free snaps and an envelope neck.',
    description: 'Gentle cotton interlock, flat seams and snaps all the way down the legs for quick changes. The envelope neck slips easily over little heads. A thoughtful gift for a new arrival.',
    fabric: '100% cotton interlock', care: BABY_CARE, tags: ['baby', 'romper', 'newborn', 'gift'], days: 6,
  },
  {
    name: 'Baby Muslin Swaddle & Bodysuit Pack', slug: 'baby-muslin-swaddle-bodysuit-pack', cat: 9, dept: 'baby', season: 'summer', age: '0–12 months',
    price: 2450, art: 'romper', colors: [['Neutral Pack', '#E9E1D3'], ['Pastel Pack', '#D8E4F0']], sizes: ['0-3M', '3-6M', '6-12M'],
    short: 'Two cotton bodysuits and a large muslin swaddle: newborn essentials in one box.',
    description: 'A soft, breathable muslin swaddle that doubles as a feeding cover and a light blanket in summer, plus two short-sleeve cotton bodysuits with snaps underneath. Comes in a gift box, ready for a new-baby visit.',
    fabric: '100% cotton muslin and cotton interlock', care: BABY_CARE, tags: ['baby', 'newborn', 'gift', 'summer'], days: 12,
  },
];

const STOCK_PATTERN = [8, 12, 0, 15, 6, 10, 3, 20, 9, 4];

function buildVariants(productIndex: number, spec: Spec): Variant[] {
  const variants: Variant[] = [];
  let n = 0;
  spec.colors.forEach(([color, hex], ci) => {
    spec.sizes.forEach((size, si) => {
      n += 1;
      variants.push({
        id: uid(3, productIndex + 1, n),
        product_id: uid(2, productIndex + 1),
        size,
        color,
        color_hex: hex,
        sku: `WG-${pad(productIndex + 1, 3)}-${ci + 1}${pad(si + 1, 2)}`,
        price: null,
        stock: STOCK_PATTERN[(productIndex + ci * 3 + si) % STOCK_PATTERN.length],
        sort_order: n,
      });
    });
  });
  return variants;
}

export const DEMO_PRODUCTS: Product[] = SPECS.map((spec, i) => ({
  id: uid(2, i + 1),
  name: spec.name,
  slug: spec.slug,
  short_description: spec.short,
  description: spec.description,
  category_id: uid(1, spec.cat),
  department: spec.dept,
  season: spec.season,
  age_group: spec.age,
  price: spec.price,
  compare_at_price: spec.compare ?? null,
  images: (PRODUCT_PHOTOS[spec.slug] ?? []).map((id) => unsplash(id, 900)),
  fabric: spec.fabric,
  care: spec.care,
  tags: spec.tags,
  art: spec.art,
  is_featured: spec.featured ?? false,
  is_new: spec.isNew ?? false,
  is_active: true,
  created_at: created(spec.days),
  category: DEMO_CATEGORIES.find((c) => c.id === uid(1, spec.cat)) ?? null,
  variants: buildVariants(i, spec),
}));

export const DEMO_POSTS: Post[] = [
  {
    id: uid(4, 1),
    title: 'Eid outfits for boys under 12: a parent’s guide',
    slug: 'eid-outfits-for-boys-under-12',
    excerpt: 'Kurta shalwar, waistcoat or prince coat? How to choose an Eid outfit he will actually keep on, with sizing tips for every age.',
    content: `Eid morning starts early and ends late. The best outfit for a boy is one that looks sharp in the first photo and is still comfortable at the last visit of the day.

## Ages 2–4: soft and simple
Choose a cotton kurta shalwar or kurta pajama with an elastic waist. Avoid stiff collars and heavy embroidery at the neck. A lined waistcoat adds the festive touch, and it comes off easily when he gets warm.

## Ages 5–8: the waistcoat set
This is the age when boys want to match Abbu. A three-piece kurta, shalwar and waistcoat set looks smart, and the waistcoat hides the creases after a long day. Look for real buttons, a cotton lining and a drawstring with elastic in the shalwar.

## Ages 9–12: sharper cuts
Older boys can carry a slimmer kurta, a churidar and even a prince coat for weddings. Let him choose the colour. He will wear it with more confidence.

## Sizing tips
- Measure his height, not his age, and check our size guide.
- If he is between sizes, go up one. Kurtas can be shortened, but they cannot be lengthened.
- Order at least two weeks before Eid so there is time for an exchange.

## Care after Eid
Hand wash festive pieces in cold water, turn them inside out and dry them in the shade. Store waistcoats on a hanger so they keep their shape for Eid ul Adha.`,
    cover_image: unsplash(POST_PHOTOS['eid-outfits-for-boys-under-12'], 1000),
    author: 'Waseem Garments',
    tags: ['boys', 'eid', 'kurta shalwar', 'guide'],
    is_published: true,
    published_at: created(2),
    created_at: created(2),
  },
  {
    id: uid(4, 2),
    title: 'How to layer kids for a Pakistani winter',
    slug: 'layering-kids-for-pakistani-winter',
    excerpt: 'Foggy mornings, warm afternoons and cold nights. Three thin layers beat one thick one. Here is how to dress them for all of it.',
    content: `Winter in most of Pakistan means cold mornings, sunny afternoons and cold evenings again. One heavy jacket makes children too hot by noon. Thin layers they can take off work better.

## 1. Base layer
A cotton vest or a long-sleeve tee. Cotton keeps sweat away from the skin, so they do not get cold after running around.

## 2. Warm middle
A knitted sweater, cardigan or fleece hoodie. Brushed fleece is warm and light; acrylic-wool knits are soft and do not itch.

## 3. Outer layer
For school mornings, a light puffer with a hood. Choose one with elastic cuffs and a chin guard on the zip. For trips up north, add a cap and a muffler.

## For winter weddings
Khaddar kurta shalwar is warm on its own. Add a thin sweater underneath and a waistcoat on top, and he is ready for an outdoor event.

## Babies
Babies lose heat quickly from the head, so a knitted hat matters. Add one more layer than you are wearing, and check the back of the neck: if it is sweaty, remove a layer.`,
    cover_image: unsplash(POST_PHOTOS['layering-kids-for-pakistani-winter'], 1000),
    author: 'Waseem Garments',
    tags: ['winter', 'kids', 'guide'],
    is_published: true,
    published_at: created(6),
    created_at: created(6),
  },
  {
    id: uid(4, 3),
    title: 'Lawn, cotton or khaddar? Choosing fabrics for kids',
    slug: 'summer-fabrics-for-kids',
    excerpt: 'A quick guide to the fabrics we use, which season each one is for, and how to wash them so they last.',
    content: `Children feel fabric more than we do. A scratchy seam or a hot synthetic can ruin a whole day. This is how we choose.

## Lawn
Fine, light and see-through when held up to the light. Perfect for May to August. We line the bodice of girls' lawn kurtis so they are never too sheer.

## Cotton and cambric
The everyday fabric. Slightly heavier than lawn, it holds a print well and survives the washing machine. Great for school-day kurtis, kurta pajama and polos.

## Cotton-viscose
Soft and flowing, with a cool feel. We use it for summer co-ords and camp shirts.

## Khaddar
Thick, warm and textured. It gets softer with every wash. Ideal for winter kurta shalwar and girls' suits.

## Knits and fleece
For winter layers. Fleece brushed on the inside traps warm air. Acrylic-wool knits keep their shape and are softer on skin than pure wool.

## Washing tips
- Wash prints inside out in cold water.
- Dry dark colours in the shade so they do not fade.
- Never wring embroidery. Roll it in a towel instead.`,
    cover_image: unsplash(POST_PHOTOS['summer-fabrics-for-kids'], 1000),
    author: 'Waseem Garments',
    tags: ['fabric', 'summer', 'care'],
    is_published: true,
    published_at: created(11),
    created_at: created(11),
  },
  {
    id: uid(4, 4),
    title: 'A school-week wardrobe for boys, in 10 pieces',
    slug: 'school-week-wardrobe-for-boys',
    excerpt: 'Ten hard-working pieces that cover school, tuition, the weekend and a family dinner, without a crowded cupboard.',
    content: `You do not need a full cupboard. You need pieces that go with each other. Here is a ten-piece list that covers a whole week for boys aged 5 to 12.

## The list
1. Two white Oxford shirts, for school events and photo day
2. Two pique polos in navy and blue, for tuition and weekends
3. Two printed or striped tees
4. One pair of adjustable-waist jeans
5. One pair of cargo shorts for summer
6. One fleece hoodie or knit sweater for winter
7. One cotton kurta shalwar, for Jummah and guests

## Why it works
Every top goes with the jeans. The polos look neat enough for tuition and relaxed enough for the park. The kurta shalwar covers Fridays and family visits.

## Make it last
Buy jeans with an adjustable waist so they fit for longer. Choose yarn-dyed stripes that do not fade. Wash tees inside out to protect prints.`,
    cover_image: unsplash(POST_PHOTOS['school-week-wardrobe-for-boys'], 1000),
    author: 'Waseem Garments',
    tags: ['boys', 'school', 'basics'],
    is_published: true,
    published_at: created(16),
    created_at: created(16),
  },
  {
    id: uid(4, 5),
    title: 'Kids’ sizes that last a whole season',
    slug: 'kids-sizes-that-last-a-season',
    excerpt: 'Children grow fast. These sizing habits help their clothes last from the first wear to the next season.',
    content: `Children can grow several centimetres in a single season. These habits help you buy once and buy right.

## Measure height, not age
Ages on labels are only a guide. Measure your child standing against a wall, then use the height column in our size guide.

## Between sizes? Go up
A kurta that is a little long can be worn now and next year. Sleeves can be rolled, and adjustable waists can be tightened.

## Check the details that grow with them
- Elastic waists with a drawstring
- Adjustable button-elastic in jeans
- Deep hems that can be let down

## Keep an exchange in mind
If something does not fit, message us on WhatsApp within 7 days for a free size exchange. Keep the tags on until you are sure.`,
    cover_image: unsplash(POST_PHOTOS['kids-sizes-that-last-a-season'], 1000),
    author: 'Waseem Garments',
    tags: ['sizing', 'kids', 'guide'],
    is_published: true,
    published_at: created(21),
    created_at: created(21),
  },
];
