/**
 * Placeholder photography for the demo shop — Pakistani children only.
 *
 * Every photo is from Unsplash (https://unsplash.com/license): free for commercial
 * use, no permission or credit needed. Each one was checked to be taken in Pakistan
 * or by a Pakistan-based photographer (Lahore, Islamabad, Rawalpindi, Peshawar,
 * Malakand, Mansehra, Bahawalpur, Sialkot, Faisalabad, Gilgit-Baltistan and more).
 *
 * They are here so the shop looks real before launch. They do not show your actual
 * products: replace them with your own photos from the dashboard. Once a product,
 * category or slide has its own image, that one is used instead.
 */
export const unsplash = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Named photos, so the same picture is easy to find and swap. */
const P = {
  boyGreyKurta: 'photo-1625595234473-c00c86c73353', // Sialkot
  boyWhiteKurta: 'photo-1739650376417-6bd9041c6ed4', // Gujranwala
  boyGarlands: 'photo-1767796704735-f4bbd932c297', // Bahawalpur
  boyGreenKurta: 'photo-1631041047692-884b00d328d5', // Lahore
  boyBrownKurta: 'photo-1787733998047-9246d7c26aca', // Malakand
  boyWhiteShirt: 'photo-1544029430-2f9af98dbe69', // Lahore
  boySchoolTie: 'photo-1698992939360-7a413b5419ce', // Mansehra
  boyBrownShirt: 'photo-1621795166651-745ceaa5c92f', // Mansehra
  boyGreyShirt: 'photo-1612432456875-4d0a73f97989', // Rawalpindi
  boyNavyShirt: 'photo-1787689002411-c2d79ce915e0', // Malakand
  boyBlueCap: 'photo-1622109133782-ba83f2dcfc76', // Mansehra
  boyColourTee: 'photo-1639566420586-1b6d3d295f88', // Pakistan
  boyYellowTee: 'photo-1787208644875-19e0ead51571', // Malakand
  boyStripeTee: 'photo-1621960883367-214c94d4a99a', // Mansehra
  boyYellowShirt: 'photo-1649829968225-6af0200590d6', // Mansehra
  boyFloralShirt: 'photo-1621960882288-0bc66f321a5d', // Mansehra
  boyFloralShirt2: 'photo-1621960882554-3006b5d4796e', // Mansehra
  boyRoad: 'photo-1721676743188-923fc1d83e7b', // Lahore
  twoBoys: 'photo-1594926319714-02fc520a5bad', // Quetta
  boyJacket: 'photo-1611662781749-2d208fec7e44', // Rawalpindi
  boyGreyHoodie: 'photo-1601054704854-1a2e79dda4d3', // Pakistan
  boyPlaidHoodie: 'photo-1621795165885-230c2b1aebbd', // Mansehra
  boyStripeSweater: 'photo-1621960882264-59d7cccd0856', // Mansehra
  boyBlueSweater: 'photo-1606386666595-d135abc1e3b2', // Pakistan
  boyScarf: 'photo-1613240986837-59355e0527a9', // Malam Jabba, Swat
  girlYellowTunic: 'photo-1789562937499-a587f3eb5b89', // Peshawar
  girlYellowTunic2: 'photo-1789579885484-86f305c45cff', // Malakand
  girlOrangeTunic: 'photo-1789563113903-3347cdc64a30', // Peshawar
  girlOrangeTunic2: 'photo-1789579703472-5ff8acb17a41', // Malakand
  girlFloralDress: 'photo-1625865447666-ed0685236b85', // Attock
  girlPolkaDress: 'photo-1629900796738-fc5523d61ea5', // Faisalabad
  girlPinkDress: 'photo-1787637241275-29722549cd44', // Malakand
  girlTealDupatta: 'photo-1622218479644-a8ef826bac87', // Mansehra
  girlYellowSuit: 'photo-1779292024314-0cf606ad457e', // Islamabad
  girlYellowBasket: 'photo-1660063986972-37dbc21f2e15', // Islamabad
  girlRedSweater: 'photo-1767779734185-dab25585c821', // Gilgit-Baltistan
  girlShawl: 'photo-1649829969226-fd18c99bbadf', // Mansehra
  brotherSister: 'photo-1573160415576-14040fab18df', // Lahore
  toddlerKurta: 'photo-1793984490906-428ffb03d303', // Bahawalpur
  toddlerKurta2: 'photo-1793984490914-4ec10937ff59', // Bahawalpur
  toddlerKurtaClap: 'photo-1793984490614-3a94aea1cb36', // Bahawalpur
  toddlerWaistcoat: 'photo-1621926289600-c12c7720c723', // Mansehra
  babyKnitHat: 'photo-1735725093711-949929d8f07f', // Mansehra
  babyOnChair: 'photo-1678282846599-315f2dcc6109', // Lahore
  babyOnLap: 'photo-1664819361293-dc828072ffcc', // Mansehra
} as const;

export const PRODUCT_PHOTOS: Record<string, string[]> = {
  // boys
  'boys-cotton-kurta-shalwar': [P.boyGreyKurta, P.boyWhiteKurta],
  'boys-kurta-shalwar-waistcoat-set': [P.boyGarlands, P.boyGreenKurta],
  'boys-khaddar-kurta-shalwar': [P.boyBrownKurta],
  'boys-embroidered-prince-coat-set': [P.boyGreenKurta, P.boyGarlands],
  'boys-oxford-shirt': [P.boyWhiteShirt, P.boySchoolTie],
  'boys-check-casual-shirt': [P.boyBrownShirt, P.boyGreyShirt],
  'boys-pique-polo': [P.boyNavyShirt, P.boyBlueCap],
  'boys-graphic-tee': [P.boyColourTee, P.boyYellowTee],
  'boys-striped-crew-tee': [P.boyStripeTee, P.boyYellowShirt],
  'boys-printed-camp-shirt-shorts-set': [P.boyFloralShirt, P.boyFloralShirt2],
  'boys-adjustable-waist-jeans': [P.boyRoad, P.twoBoys],
  'boys-cotton-cargo-shorts': [P.boyYellowTee, P.boyColourTee],
  'boys-quilted-puffer-jacket': [P.boyJacket, P.twoBoys],
  'boys-fleece-pullover-hoodie': [P.boyGreyHoodie, P.boyPlaidHoodie],
  'boys-striped-knit-sweater': [P.boyStripeSweater, P.boyBlueSweater],
  'boys-knitted-cap-muffler-set': [P.boyScarf],
  // girls
  'girls-printed-lawn-kurti-shalwar': [P.girlYellowTunic, P.girlYellowTunic2],
  'girls-block-print-kurti-tights': [P.girlOrangeTunic, P.girlOrangeTunic2],
  'girls-embroidered-gharara-set': [P.girlFloralDress],
  'girls-tiered-cotton-frock': [P.girlPolkaDress, P.girlPinkDress],
  'girls-festive-frock-dupatta': [P.girlTealDupatta],
  'girls-shalwar-kameez-dupatta': [P.girlYellowSuit, P.girlYellowBasket],
  'girls-cable-knit-cardigan': [P.girlRedSweater],
  'girls-khaddar-suit-shawl': [P.girlShawl],
  // baby
  'baby-first-kurta-pajama': [P.toddlerKurta, P.toddlerKurta2],
  'baby-festive-kurta-set': [P.toddlerKurtaClap, P.toddlerKurta],
  'baby-winter-waistcoat-set': [P.toddlerWaistcoat],
  'baby-knit-sweater-hat-set': [P.babyKnitHat],
  'baby-cotton-snap-romper': [P.babyOnChair],
  'baby-muslin-swaddle-bodysuit-pack': [P.babyOnLap],
};

export const CATEGORY_PHOTOS: Record<string, string> = {
  eastern: P.boyGarlands,
  'shirts-polos': P.boyNavyShirt,
  't-shirts': P.boyYellowTee,
  'jeans-trousers': P.boyRoad,
  frocks: P.girlPolkaDress,
  'co-ords': P.boyFloralShirt,
  'jackets-hoodies': P.boyGreyHoodie,
  sweaters: P.girlRedSweater,
  babywear: P.toddlerKurtaClap,
};

export const POST_PHOTOS: Record<string, string> = {
  'eid-outfits-for-boys-under-12': P.boyGreenKurta,
  'layering-kids-for-pakistani-winter': P.boyStripeSweater,
  'summer-fabrics-for-kids': P.girlYellowTunic2,
  'school-week-wardrobe-for-boys': P.boySchoolTie,
  'kids-sizes-that-last-a-season': P.brotherSister,
};

/** Fixed brand imagery used on the home page, menus and about page. */
export const BRAND_PHOTOS = {
  slideWinter: unsplash(P.twoBoys, 1920),
  slideFestive: unsplash(P.boyBrownKurta, 1920),
  slideBoys: unsplash(P.boyNavyShirt, 1920),
  deptBoys: unsplash(P.boyWhiteKurta, 1200),
  deptGirls: unsplash(P.girlYellowTunic, 1200),
  deptBaby: unsplash(P.toddlerKurta2, 1200),
  // Kept for when the women's and men's departments open: replace with your own photos.
  deptWomen: '',
  deptMen: '',
  seasonWinter: unsplash(P.boyScarf, 1200),
  seasonSummer: unsplash(P.girlYellowSuit, 1200),
  festive: unsplash(P.boyGarlands, 1000),
  story: unsplash(P.brotherSister, 1000),
  menuBoys: unsplash(P.boyGreyKurta, 700),
  menuGirls: unsplash(P.girlOrangeTunic, 700),
  menuBaby: unsplash(P.toddlerKurtaClap, 700),
  boysSpotlight: unsplash(P.boyWhiteShirt, 1200),
};
