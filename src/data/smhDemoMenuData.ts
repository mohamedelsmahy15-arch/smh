import type { SampleKey } from '../config/smhCatalog';
import type { SmhLang } from '../utils/smhSite';

export type VenueMode = 'restaurant' | 'cafe' | 'both';

export type HeroDemoCategoryKey =
  | 'waqid'
  | 'pizza'
  | 'crispy'
  | 'seafood'
  | 'cafe'
  | 'gelato';

export type DemoSubTabKey = 'main' | 'sides' | 'cafe';

export interface DemoMenuItem {
  id: string;
  category: HeroDemoCategoryKey;
  subTab: 'main' | 'sides';
  name: Record<SmhLang, string>;
  desc: Record<SmhLang, string>;
  price: number;
  image: string;
  tag?: Record<SmhLang, string>;
}

export interface DemoCategoryMeta {
  key: HeroDemoCategoryKey;
  previewSample: SampleKey;
  group: 'restaurant' | 'cafe';
  label: Record<SmhLang, string>;
  defaultBrand: Record<SmhLang, string>;
  tagline: Record<SmhLang, string>;
  heroImage: string;
  accentDark: string;
  accentLight: string;
  subTabs: Record<'main' | 'sides', Record<SmhLang, string>>;
  iconClass: string;
}

export const VENUE_MODES: Array<{
  key: VenueMode;
  label: Record<SmhLang, string>;
  shortHint: Record<SmhLang, string>;
}> = [
  {
    key: 'restaurant',
    label: { ar: 'مطعم', en: 'Restaurant' },
    shortHint: { ar: 'مشويات · بيتزا · كرنشي · أسماك', en: 'Grill · Pizza · Crispy · Seafood' },
  },
  {
    key: 'cafe',
    label: { ar: 'كافيه', en: 'Cafe' },
    shortHint: { ar: 'قهوة مختصة · جيلاتي ومخبوزات', en: 'Specialty coffee · Gelato & bakery' },
  },
  {
    key: 'both',
    label: { ar: 'الاتنين مع بعض', en: 'Both' },
    shortHint: { ar: 'منيو مطعم + ركن كافيه مدمج', en: 'Restaurant + Cafe combo menu' },
  },
];

/**
 * Verified illustrative demo menu items sourced from local assets under public/assets/.
 * Prices are strictly demo placeholders in EGP (ج.م), not live restaurant quotes.
 */
export const DEMO_CATEGORIES: DemoCategoryMeta[] = [
  {
    key: 'waqid',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'مشويات', en: 'Grill' },
    defaultBrand: { ar: 'مطعم وقيد للمشويات', en: 'Waqid Charcoal Grill' },
    tagline: { ar: 'فحم بلدي ومشويات طازة', en: 'Fresh charcoal grill & mezze' },
    heroImage: '/assets/menu/hero.webp',
    accentDark: '#DBA434',
    accentLight: '#9A6315',
    subTabs: {
      main: { ar: 'المشاوي', en: 'Grill' },
      sides: { ar: 'المقبلات', en: 'Sides' },
    },
    iconClass: 'smh-ico-grill',
  },
  {
    key: 'pizza',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'بيتزا', en: 'Pizza' },
    defaultBrand: { ar: 'فرن نابولي بيتزا', en: 'Napoli Oven Pizza' },
    tagline: { ar: 'عجينة مخمّرة وموتزاريلا طازة', en: 'Wood-fired dough & fresh cheese' },
    heroImage: '/assets/pizza/hero.jpg',
    accentDark: '#F29F4B',
    accentLight: '#B44318',
    subTabs: {
      main: { ar: 'البيتزا', en: 'Pizzas' },
      sides: { ar: 'المقبلات', en: 'Sides' },
    },
    iconClass: 'smh-ico-pizza',
  },
  {
    key: 'crispy',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'فراخ كرنشي', en: 'Crispy Chicken' },
    defaultBrand: { ar: 'كرنشي بايت', en: 'Crunchy Bite' },
    tagline: { ar: 'تتبيلة مقرمشة وصوصات طازة', en: 'Golden crunch & house dips' },
    heroImage: '/assets/crispy/hero.jpg',
    accentDark: '#FCD978',
    accentLight: '#A85B0A',
    subTabs: {
      main: { ar: 'الكرنشي', en: 'Crispy' },
      sides: { ar: 'فرايز وصوصات', en: 'Fries & Dips' },
    },
    iconClass: 'smh-ico-crispy',
  },
  {
    key: 'seafood',
    previewSample: 'seafood',
    group: 'restaurant',
    label: { ar: 'أسماك', en: 'Seafood' },
    defaultBrand: { ar: 'مرسى بحري للأسماك', en: 'Marsa Bahry Seafood' },
    tagline: { ar: 'صيد البحر طازة يومياً', en: 'Fresh Alexandria catch daily' },
    heroImage: '/assets/seafood/hero.webp',
    accentDark: '#68B5D8',
    accentLight: '#0B4E6E',
    subTabs: {
      main: { ar: 'الأسماك', en: 'Catch' },
      sides: { ar: 'شوربة وأرز', en: 'Soup & Rice' },
    },
    iconClass: 'smh-ico-seafood',
  },
  {
    key: 'cafe',
    previewSample: 'cafe',
    group: 'cafe',
    label: { ar: 'كافيه ومخبوزات', en: 'Coffee & Bakery' },
    defaultBrand: { ar: 'سُكّر وقهوة كافيه', en: 'Sukkar & Qahwa Cafe' },
    tagline: { ar: 'قهوة مختصة ومخبوزات طازة', en: 'Specialty coffee & bakery' },
    heroImage: '/assets/cafe/hero.webp',
    accentDark: '#FCD978',
    accentLight: '#8C5A2B',
    subTabs: {
      main: { ar: 'القهوة', en: 'Coffee' },
      sides: { ar: 'المخبوزات', en: 'Bakery' },
    },
    iconClass: 'smh-ico-cafe',
  },
  {
    key: 'gelato',
    previewSample: 'gelato',
    group: 'cafe',
    label: { ar: 'جيلاتي ووافل', en: 'Gelato & Waffles' },
    defaultBrand: { ar: 'جيلاتي الكورنيش', en: 'Corniche Gelato' },
    tagline: { ar: 'نكهات إسكندراني وحلويات دافية', en: 'Artisan scoops & warm waffles' },
    heroImage: '/assets/gelato/hero.webp',
    accentDark: '#FCD978',
    accentLight: '#A64B63',
    subTabs: {
      main: { ar: 'جيلاتي', en: 'Scoops' },
      sides: { ar: 'وافل ودافي', en: 'Warm' },
    },
    iconClass: 'smh-ico-gelato',
  },
];

export const DEMO_MENU_ITEMS: DemoMenuItem[] = [
  // Grill (Waqid)
  {
    id: 'waqid-kofta',
    category: 'waqid',
    subTab: 'main',
    name: { ar: 'كفتة بلدي', en: 'Baladi Kofta' },
    desc: {
      ar: 'لحمة مفرومة بالسكينة مع بقدونس وتوابل، بتتسيخ وقت الطلب.',
      en: 'Hand-minced beef skewers grilled fresh over charcoal.',
    },
    price: 220,
    image: '/assets/menu/kofta.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'waqid-kebab',
    category: 'waqid',
    subTab: 'main',
    name: { ar: 'كباب لحم', en: 'Beef Kebab' },
    desc: {
      ar: 'قطع لحم بلدي متقطعة يدوي ومتشوية على نار هادية.',
      en: 'Tender hand-cut beef chunks slow-grilled over embers.',
    },
    price: 260,
    image: '/assets/menu/kebab.webp',
  },
  {
    id: 'waqid-tawook',
    category: 'waqid',
    subTab: 'main',
    name: { ar: 'شيش طاووق', en: 'Shish Tawook' },
    desc: {
      ar: 'مكعبات فراخ متتبلة بليمون وتوم وزبادي وبهارات خفيفة.',
      en: 'Marinated chicken cubes with lemon, garlic, and yogurt.',
    },
    price: 180,
    image: '/assets/menu/shish-tawook.webp',
  },
  {
    id: 'waqid-mixed',
    category: 'waqid',
    subTab: 'main',
    name: { ar: 'صينية مشكل على الفحم', en: 'Mixed Grill Platter' },
    desc: {
      ar: 'كفتة وكباب وريش ضاني مع خضار مشوي تكفي اتنين.',
      en: 'Kofta, kebab, and lamb chops with grilled vegetables for two.',
    },
    price: 480,
    image: '/assets/menu/mixed-grill.webp',
    tag: { ar: 'للمشاركة', en: 'Sharing' },
  },
  {
    id: 'waqid-tahina',
    category: 'waqid',
    subTab: 'sides',
    name: { ar: 'طحينة بالصنوبر', en: 'Pine Nut Tahina' },
    desc: {
      ar: 'سمسم بلدي ناعم مع لمسة ليمون وتوم ورشة صنوبر محمص.',
      en: 'Silky sesame tahina topped with lemon and toasted pine nuts.',
    },
    price: 50,
    image: '/assets/menu/tahina.webp',
  },
  {
    id: 'waqid-chops',
    category: 'waqid',
    subTab: 'sides',
    name: { ar: 'ريش ضاني مشوية', en: 'Grilled Lamb Chops' },
    desc: {
      ar: 'ريش ضاني بلدي مقرمشة من بره وطريه من جوه.',
      en: 'Charcoal-seared local lamb chops, crisp outside and juicy inside.',
    },
    price: 340,
    image: '/assets/menu/lamb-chops.webp',
  },

  // Pizza (Illustrative Demo Items)
  {
    id: 'pizza-margherita',
    category: 'pizza',
    subTab: 'main',
    name: { ar: 'مارجريتا نابولي', en: 'Napoli Margherita' },
    desc: {
      ar: 'صلصة طماطم إيطالية، موتزاريلا طازة، وأوراق ريحان فريش.',
      en: 'Rich tomato sauce, creamy melted mozzarella, and fresh basil.',
    },
    price: 195,
    image: '/assets/pizza/margherita.jpg',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'pizza-pepperoni',
    category: 'pizza',
    subTab: 'main',
    name: { ar: 'بيبروني موتزاريلا', en: 'Crispy Pepperoni' },
    desc: {
      ar: 'شرائح بيبروني بقري محمصة على أطراف ذهبية وجبنة موتزاريلا سايحة.',
      en: 'Crisped beef pepperoni cups over bubbling golden mozzarella.',
    },
    price: 245,
    image: '/assets/pizza/pepperoni.jpg',
    tag: { ar: 'مقرمشة', en: 'Bestseller' },
  },
  {
    id: 'pizza-garlic-bread',
    category: 'pizza',
    subTab: 'sides',
    name: { ar: 'عيش بالثوم والموتزاريلا', en: 'Cheesy Garlic Bread' },
    desc: {
      ar: 'أصابع خبز مخبوزة طازة بالزبدة والثوم والجبنة مع صوص مارينارا.',
      en: 'Baked garlic breadsticks loaded with mozzarella and marinara dip.',
    },
    price: 85,
    image: '/assets/pizza/garlic-bread.jpg',
  },

  // Crispy Chicken (Illustrative Demo Items)
  {
    id: 'crispy-strips',
    category: 'crispy',
    subTab: 'main',
    name: { ar: 'بوكس ستربس كرنشي', en: 'Crispy Strips Box' },
    desc: {
      ar: 'قطع صدور فراخ بتغليفة مقرمشة ذهبية مع كول سلو وصوصين اختياري.',
      en: 'Golden crunchy chicken tenders served with coleslaw and two dips.',
    },
    price: 215,
    image: '/assets/crispy/strips.jpg',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'crispy-burger',
    category: 'crispy',
    subTab: 'main',
    name: { ar: 'برجر فراخ كرنشي', en: 'Crispy Chicken Burger' },
    desc: {
      ar: 'فيليه مقرمش في خبز بريوش محمص مع جبنة شيدر وخيار مخلل وصوص خاص.',
      en: 'Crunchy fillet in toasted brioche with cheddar, pickles, and house sauce.',
    },
    price: 185,
    image: '/assets/crispy/burger.jpg',
    tag: { ar: 'دبل قرمشة', en: 'Chef Pick' },
  },
  {
    id: 'crispy-loaded-fries',
    category: 'crispy',
    subTab: 'sides',
    name: { ar: 'فرايز تشيدر وكرنشي', en: 'Loaded Crispy Fries' },
    desc: {
      ar: 'بطاطس متبّلة غرقانة صوص شيدر دافي وقطع فراخ مقرمشة وهالبينو.',
      en: 'Seasoned fries topped with melted cheddar, crispy bites, and jalapenos.',
    },
    price: 110,
    image: '/assets/crispy/loaded-fries.jpg',
  },

  // Cafe (Sukkar & Qahwa)
  {
    id: 'cafe-spanish-latte',
    category: 'cafe',
    subTab: 'main',
    name: { ar: 'آيس سبانش لاتيه', en: 'Iced Spanish Latte' },
    desc: {
      ar: 'دبل شوت إسبريسو مع لبن بارد ولمسة حليب مكثف محلى.',
      en: 'Double espresso shot over cold milk and sweetened cream.',
    },
    price: 95,
    image: '/assets/cafe/spanish-latte.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'cafe-flat-white',
    category: 'cafe',
    subTab: 'main',
    name: { ar: 'فلات وايت', en: 'Flat White' },
    desc: {
      ar: 'قوام كريمي متوازن ونكهة بن واضحة.',
      en: 'Velvety microfoam paired with a balanced rich espresso.',
    },
    price: 80,
    image: '/assets/cafe/flat-white.webp',
  },
  {
    id: 'cafe-v60',
    category: 'cafe',
    subTab: 'main',
    name: { ar: 'قهوة مقطرة V60', en: 'V60 Pour Over' },
    desc: {
      ar: 'حبوب إثيوبية مختارة بنكهات فاكهية نظيفة.',
      en: 'Selected Ethiopian beans brewed cleanly with floral notes.',
    },
    price: 110,
    image: '/assets/cafe/v60.webp',
  },
  {
    id: 'cafe-croissant',
    category: 'cafe',
    subTab: 'sides',
    name: { ar: 'كرواسون لوز', en: 'Almond Croissant' },
    desc: {
      ar: 'مورّق بالزبدة الطبيعي ومحشو كريمة لوز خفيفة.',
      en: 'Flaky butter croissant filled with light toasted almond cream.',
    },
    price: 85,
    image: '/assets/cafe/croissant-almond.webp',
    tag: { ar: 'طازج يومياً', en: 'Fresh' },
  },
  {
    id: 'cafe-san-sebastian',
    category: 'cafe',
    subTab: 'sides',
    name: { ar: 'تشيز كيك سان سباستيان', en: 'San Sebastian Cheesecake' },
    desc: {
      ar: 'كريمية من جوه مع صوص شوكولاتة بلجيكي دافي.',
      en: 'Creamy Basque cheesecake finished with warm Belgian chocolate.',
    },
    price: 125,
    image: '/assets/cafe/san-sebastian.webp',
  },

  // Seafood (Marsa Bahry)
  {
    id: 'seafood-sea-bass',
    category: 'seafood',
    subTab: 'main',
    name: { ar: 'قاروص زيت وليمون', en: 'Sea Bass Oil & Lemon' },
    desc: {
      ar: 'سمكة قاروص طازة مشوية بالشبت والتوم وزيت الزيتون والليمون.',
      en: 'Fresh sea bass baked with dill, garlic, olive oil, and lemon.',
    },
    price: 290,
    image: '/assets/seafood/sea-bass.webp',
    tag: { ar: 'صيد اليوم', en: 'Daily Catch' },
  },
  {
    id: 'seafood-shrimp',
    category: 'seafood',
    subTab: 'main',
    name: { ar: 'جمبري باترفلاي بالزبدة', en: 'Butterfly Garlic Shrimp' },
    desc: {
      ar: 'جمبري جامبو مشوّح بزبدة التوم والليمون والكزبرة الخضرا.',
      en: 'Jumbo butterflied shrimp seared in lemon-garlic herb butter.',
    },
    price: 340,
    image: '/assets/seafood/shrimp.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'seafood-calamari',
    category: 'seafood',
    subTab: 'main',
    name: { ar: 'كاليماري مقلي كرسبي', en: 'Crispy Fried Calamari' },
    desc: {
      ar: 'حلقات كاليماري طرية بتوابل البحر وتغليفة مقرمشة خفيفة.',
      en: 'Tender sea-seasoned calamari rings in a light crisp coat.',
    },
    price: 195,
    image: '/assets/seafood/calamari.webp',
  },
  {
    id: 'seafood-soup',
    category: 'seafood',
    subTab: 'sides',
    name: { ar: 'شوربة سي فود كريمة', en: 'Creamy Seafood Soup' },
    desc: {
      ar: 'غنية بالجمبري والكاليماري وبلح البحر بلمسة كريمة وشبت.',
      en: 'Rich cream soup loaded with shrimp, calamari, and mussels.',
    },
    price: 145,
    image: '/assets/seafood/soup.webp',
  },
  {
    id: 'seafood-rice',
    category: 'seafood',
    subTab: 'sides',
    name: { ar: 'أرز صيادية إسكندراني', en: 'Alexandria Sayadeya Rice' },
    desc: {
      ar: 'أرز بني بالبصل المكرمل وتوابل البحر ورشة صنوبر محمص.',
      en: 'Caramelized onion spiced rice finished with toasted pine nuts.',
    },
    price: 55,
    image: '/assets/seafood/sayadeya.webp',
  },

  // Gelato (Corniche Gelato)
  {
    id: 'gelato-pistachio',
    category: 'gelato',
    subTab: 'main',
    name: { ar: 'جيلاتي فستق محمص', en: 'Roasted Pistachio Gelato' },
    desc: {
      ar: 'كريمة فستق محمص أصيل مع رشّة مكسرات مجروشة.',
      en: 'Authentic roasted pistachio gelato with crushed nuts.',
    },
    price: 85,
    image: '/assets/gelato/pistachio.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'gelato-mango-berry',
    category: 'gelato',
    subTab: 'main',
    name: { ar: 'كوكتيل مانجا وفراولة', en: 'Mango & Berry Sorbet' },
    desc: {
      ar: 'طبقات سوربيه مانجا عويس طبيعي مع فراولة فريش ونعناع.',
      en: 'Layers of natural mango sorbet, fresh strawberry, and mint.',
    },
    price: 75,
    image: '/assets/gelato/mango-berry.webp',
  },
  {
    id: 'gelato-waffle',
    category: 'gelato',
    subTab: 'sides',
    name: { ar: 'وافل لوتس وكراميل', en: 'Lotus & Caramel Waffle' },
    desc: {
      ar: 'وافل بلجيكي دافي مع بولة فانيليا كريمي وصوص كراميل.',
      en: 'Warm Belgian waffle topped with vanilla gelato and caramel.',
    },
    price: 110,
    image: '/assets/gelato/lotus-waffle.webp',
    tag: { ar: 'دافي وطازج', en: 'Warm' },
  },
  {
    id: 'gelato-affogato',
    category: 'gelato',
    subTab: 'sides',
    name: { ar: 'أفوجاتو إسبريسو', en: 'Espresso Affogato' },
    desc: {
      ar: 'بولة فانيليا مدغشقر غرقانة في شوت إسبريسو سخن.',
      en: 'Madagascar vanilla scoop drowned in hot espresso.',
    },
    price: 90,
    image: '/assets/gelato/affogato.webp',
  },
];

export function getDemoCategoryMeta(key: HeroDemoCategoryKey): DemoCategoryMeta {
  return DEMO_CATEGORIES.find((c) => c.key === key) || DEMO_CATEGORIES[0];
}

export function getSpecialtiesForVenueMode(mode: VenueMode): DemoCategoryMeta[] {
  if (mode === 'cafe') {
    return DEMO_CATEGORIES.filter((c) => c.group === 'cafe');
  }
  return DEMO_CATEGORIES.filter((c) => c.group === 'restaurant');
}

export function getDemoItemsForCategory(key: HeroDemoCategoryKey): DemoMenuItem[] {
  return DEMO_MENU_ITEMS.filter((item) => item.category === key);
}

export function getDemoItemsForSubTab(
  category: HeroDemoCategoryKey,
  subTab: DemoSubTabKey,
  venueMode: VenueMode
): DemoMenuItem[] {
  if (subTab === 'cafe' && venueMode === 'both') {
    return DEMO_MENU_ITEMS.filter((item) => item.category === 'cafe').slice(0, 4);
  }
  return DEMO_MENU_ITEMS.filter(
    (item) => item.category === category && item.subTab === subTab
  );
}

export function getVenueModeLabel(mode: VenueMode, lang: SmhLang): string {
  if (mode === 'both') {
    return lang === 'ar' ? 'مطعم وكافيه' : 'Restaurant & Cafe';
  }
  if (mode === 'cafe') {
    return lang === 'ar' ? 'كافيه' : 'Cafe';
  }
  return lang === 'ar' ? 'مطعم' : 'Restaurant';
}

const SKIP_PREFIXES = new Set([
  'مطعم',
  'كافيه',
  'محل',
  'فرن',
  'مقهى',
  'the',
  'cafe',
  'restaurant',
]);

export function getBrandMonogram(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'SM';
  const words = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = words.filter((w) => !SKIP_PREFIXES.has(w.toLowerCase()));
  const pool = meaningful.length > 0 ? meaningful : words;

  const isArabic = /[\u0600-\u06FF]/.test(pool[0]);
  if (isArabic) {
    // Strip leading "ال" only if there's more than 2 chars so "النيل" shows "ن", not "ا"
    const normalized = pool[0].startsWith('ال') && pool[0].length > 3 ? pool[0].slice(2) : pool[0];
    return Array.from(normalized)[0] || 'م';
  }

  if (pool.length === 1) {
    return pool[0].slice(0, 2).toUpperCase();
  }
  const first = Array.from(pool[0])[0] || '';
  const second = Array.from(pool[1])[0] || '';
  return `${first}${second}`.toUpperCase();
}
