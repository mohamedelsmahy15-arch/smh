import type { SampleKey } from '../config/smhCatalog';
import type { SmhLang } from '../utils/smhSite';

export type VenueMode = 'restaurant' | 'cafe' | 'both';

export type HeroDemoCategoryKey =
  | 'waqid'
  | 'pizza'
  | 'crispy'
  | 'burger'
  | 'crepe'
  | 'seafood'
  | 'cafe'
  | 'gelato';

export type DemoSubTabKey = 'main' | 'sides' | 'cafe';

export interface DemoMenuItem {
  id: string;
  category: HeroDemoCategoryKey;
  subTab: 'main' | 'sides';
  isAddon?: boolean;
  name: Record<SmhLang, string>;
  desc: Record<SmhLang, string>;
  price: number;
  image: string;
  tag?: Record<SmhLang, string>;
}

export const DEFAULT_HERO_SPECIALTY: HeroDemoCategoryKey = 'seafood';
export const DEMO_FREE_DELIVERY_THRESHOLD = 350;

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
  microDesc: Record<SmhLang, string>;
}> = [
  {
    key: 'restaurant',
    label: { ar: 'مطعم', en: 'Restaurant' },
    microDesc: {
      ar: 'منيو أكل + مقبلات + بحث سريع وطلب واتساب',
      en: 'Food menu + sides + instant search & WhatsApp',
    },
  },
  {
    key: 'cafe',
    label: { ar: 'كافيه', en: 'Cafe' },
    microDesc: {
      ar: 'منيو مشروبات ومخبوزات/جيلاتي + طلب واتساب',
      en: 'Drinks, bakery or gelato menu + WhatsApp',
    },
  },
  {
    key: 'both',
    label: { ar: 'الاتنين مع بعض', en: 'Both' },
    microDesc: {
      ar: 'منيو أكل كامل + ركن كافيه وحلويات مدمج تلقائياً',
      en: 'Full food menu + merged Cafe Corner automatically',
    },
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
    tagline: { ar: 'فحم بلدي ومشويات طازة · سموحة', en: 'Fresh charcoal grill & mezze' },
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
    key: 'burger',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'برجر', en: 'Burgers' },
    defaultBrand: { ar: 'سماش هاوس', en: 'Smash House' },
    tagline: { ar: 'لحم فريش وخبز بريوش · كفر عبده', en: 'Smash beef & toasted brioche' },
    heroImage: '/assets/burger/hero.webp',
    accentDark: '#F2A93B',
    accentLight: '#9B4D11',
    subTabs: {
      main: { ar: 'البرجر', en: 'Burgers' },
      sides: { ar: 'مقرمشات', en: 'Sides' },
    },
    iconClass: 'smh-ico-burger',
  },
  {
    key: 'crepe',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'كريب وشاورما', en: 'Crepe & Shawarma' },
    defaultBrand: { ar: 'شام ورول', en: 'Sham & Roll' },
    tagline: { ar: 'شاورما سوري وكريب سخن · لوران', en: 'Syrian shawarma & savory crepes' },
    heroImage: '/assets/crepe/hero.webp',
    accentDark: '#FCD978',
    accentLight: '#9B5A12',
    subTabs: {
      main: { ar: 'السندوتشات', en: 'Wraps' },
      sides: { ar: 'الوجبات', en: 'Platters' },
    },
    iconClass: 'smh-ico-crepe',
  },
  {
    key: 'pizza',
    previewSample: 'waqid',
    group: 'restaurant',
    label: { ar: 'بيتزا', en: 'Pizza' },
    defaultBrand: { ar: 'فرن نابولي بيتزا', en: 'Napoli Oven Pizza' },
    tagline: { ar: 'عجينة مخمّرة وموتزاريلا طازة', en: 'Wood-fired dough & fresh cheese' },
    heroImage: '/assets/pizza/hero.webp',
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
    heroImage: '/assets/crispy/hero.webp',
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
    tagline: { ar: 'صيد البحر طازة يومياً · بحري', en: 'Fresh Alexandria catch daily' },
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
    id: 'waqid-chops',
    category: 'waqid',
    subTab: 'main',
    name: { ar: 'ريش ضاني مشوية', en: 'Grilled Lamb Chops' },
    desc: {
      ar: 'ريش ضاني بلدي مقرمشة من بره وطريه من جوه.',
      en: 'Charcoal-seared local lamb chops, crisp outside and juicy inside.',
    },
    price: 340,
    image: '/assets/menu/lamb-chops.webp',
  },
  {
    id: 'waqid-tahina',
    category: 'waqid',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'طحينة بالصنوبر', en: 'Pine Nut Tahina' },
    desc: {
      ar: 'سمسم بلدي ناعم مع لمسة ليمون وتوم ورشة صنوبر محمص.',
      en: 'Silky sesame tahina topped with lemon and toasted pine nuts.',
    },
    price: 35,
    image: '/assets/menu/tahina.webp',
    tag: { ar: 'إضافة', en: 'Add-on' },
  },
  {
    id: 'waqid-salad',
    category: 'waqid',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'سلطة بلدي فريش', en: 'Fresh Baladi Salad' },
    desc: {
      ar: 'طماطم وخيار وبقدونس وليمون وتتبيلة بيتي خفيفة.',
      en: 'Crisp chopped tomato, cucumber, parsley, and lemon dressing.',
    },
    price: 30,
    image: '/assets/menu/baladi-salad.webp',
  },
  {
    id: 'waqid-bread',
    category: 'waqid',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'عيش بلدي سخن (2 رغيف)', en: 'Warm Baladi Bread (2)' },
    desc: {
      ar: 'عيش بلدي طازج يكمّل المشويات والطحينة.',
      en: 'Fresh toasted Egyptian flatbread served warm.',
    },
    price: 15,
    image: '/assets/menu/baladi-bread.webp',
  },
  {
    id: 'waqid-cola',
    category: 'waqid',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد ومنعش يكمّل وجبتك.',
      en: 'Ice-cold refreshing cola soft drink.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
    tag: { ar: 'منعش', en: 'Chilled' },
  },

  // Burger (Illustrative Demo Items)
  {
    id: 'burger-smash',
    category: 'burger',
    subTab: 'main',
    name: { ar: 'دبل سماش تشيز', en: 'Double Smash Cheese' },
    desc: {
      ar: 'قطعتين لحم بلدي فريش بأطراف مقرمشة وشيدر أمريكي وبصل مكرمل في بريوش.',
      en: 'Double seared beef patties, melted cheddar, caramelized onions, and brioche.',
    },
    price: 210,
    image: '/assets/burger/smash.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'burger-truffle',
    category: 'burger',
    subTab: 'main',
    name: { ar: 'برجر مشروم وترافل', en: 'Mushroom Truffle Burger' },
    desc: {
      ar: 'لحم مشوي مع مشروم سوتيه وجبنة سويسري وصوص ترافل كريمي.',
      en: 'Grilled beef with sauteed mushrooms, Swiss cheese, and creamy truffle sauce.',
    },
    price: 245,
    image: '/assets/burger/truffle.webp',
    tag: { ar: 'سيجنتشر', en: 'Signature' },
  },
  {
    id: 'burger-onion-rings',
    category: 'burger',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'حلقات بصل مقرمشة', en: 'Crispy Onion Rings' },
    desc: {
      ar: 'حلقات بصل ذهبية بتغليفة مقرمشة مع صوص سموكي باربكيو.',
      en: 'Golden battered onion rings served with smoky barbecue dip.',
    },
    price: 75,
    image: '/assets/burger/onion-rings.webp',
  },
  {
    id: 'burger-fries',
    category: 'burger',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بطاطس مقرمشة ذهبية', en: 'Crispy Golden Fries' },
    desc: {
      ar: 'بطاطس متبّلة مقلية وقت الطلب، جاهزة جنب أي برجر.',
      en: 'Hot seasoned golden fries cooked to order.',
    },
    price: 55,
    image: '/assets/addons/fries.jpg',
    tag: { ar: 'الأكثر إضافة', en: 'Popular' },
  },
  {
    id: 'burger-dips',
    category: 'burger',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'كاتشب وصوص شيدر ومايو', en: 'Ketchup, Mayo & Cheddar Trio' },
    desc: {
      ar: 'تشكيلة 3 صوصات غنية: كاتشب طماطم، مايونيز وتوم، وشيدر دافي.',
      en: 'Three dipping cups: tomato ketchup, garlic mayo, and warm cheddar.',
    },
    price: 30,
    image: '/assets/addons/ketchup-dips.jpg',
    tag: { ar: 'إضافة', en: 'Add-on' },
  },
  {
    id: 'burger-cola',
    category: 'burger',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد ومنعش يكمّل وجبة البرجر.',
      en: 'Ice-cold refreshing cola soft drink.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
  },

  // Crepe & Shawarma (Illustrative Demo Items)
  {
    id: 'crepe-shawarma-wrap',
    category: 'crepe',
    subTab: 'main',
    name: { ar: 'سندوتش شاورما فراخ سوري', en: 'Syrian Chicken Shawarma' },
    desc: {
      ar: 'عيش صاج محمّص بشاورما فراخ متبلة وتومية كريمي وخيار مخلل.',
      en: 'Toasted saj wrap with seasoned chicken shawarma, toumeya, and pickles.',
    },
    price: 95,
    image: '/assets/crepe/shawarma-wrap.webp',
    tag: { ar: 'الأكثر طلباً', en: 'Popular' },
  },
  {
    id: 'crepe-crispy-cheese',
    category: 'crepe',
    subTab: 'main',
    name: { ar: 'كريب كرنشي بالجبن', en: 'Crispy Chicken Crepe' },
    desc: {
      ar: 'كريب ذهبي مقرمش محشو ستربس فراخ وموتزاريلا وشيدر وفلفل ألوان.',
      en: 'Golden savory crepe packed with crispy strips, mozzarella, cheddar, and peppers.',
    },
    price: 135,
    image: '/assets/crepe/crepe-crispy.webp',
    tag: { ar: 'سخن وطازة', en: 'Hot & Crisp' },
  },
  {
    id: 'crepe-arabic-meal',
    category: 'crepe',
    subTab: 'main',
    name: { ar: 'وجبة شاورما عربي', en: 'Arabic Shawarma Meal' },
    desc: {
      ar: 'رول شاورما مقطع مع بطاطس متبّلة وتومية ومخللات مشكلة.',
      en: 'Sliced toasted shawarma rolls with seasoned fries, garlic dip, and pickles.',
    },
    price: 165,
    image: '/assets/crepe/arabic-meal.webp',
  },
  {
    id: 'crepe-toumeya',
    category: 'crepe',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'علبة تومية كريمي', en: 'Creamy Garlic Toumeya' },
    desc: {
      ar: 'تومية سوري ناعمة ومضبوطة جنب الشاورما والكريب.',
      en: 'Smooth Syrian-style garlic dip.',
    },
    price: 20,
    image: '/assets/menu/toumeya.webp',
    tag: { ar: 'إضافة', en: 'Add-on' },
  },
  {
    id: 'crepe-fries',
    category: 'crepe',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بطاطس مقرمشة متبّلة', en: 'Seasoned Crispy Fries' },
    desc: {
      ar: 'باكت بطاطس ذهبية سخنة مع رشة بهارات خفيفة.',
      en: 'Hot crispy fries with light house seasoning.',
    },
    price: 55,
    image: '/assets/addons/fries.jpg',
  },
  {
    id: 'crepe-cola',
    category: 'crepe',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد ومنعش مع السندوتشات والكريب.',
      en: 'Ice-cold refreshing cola soft drink.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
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
    image: '/assets/pizza/margherita.webp',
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
    image: '/assets/pizza/pepperoni.webp',
    tag: { ar: 'مقرمشة', en: 'Bestseller' },
  },
  {
    id: 'pizza-garlic-bread',
    category: 'pizza',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'عيش بالثوم والموتزاريلا', en: 'Cheesy Garlic Bread' },
    desc: {
      ar: 'أصابع خبز مخبوزة طازة بالزبدة والثوم والجبنة مع صوص مارينارا.',
      en: 'Baked garlic breadsticks loaded with mozzarella and marinara dip.',
    },
    price: 85,
    image: '/assets/pizza/garlic-bread.webp',
  },
  {
    id: 'pizza-dips',
    category: 'pizza',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'كاتشب وصوص رانش وشيدر', en: 'Ketchup, Ranch & Cheddar Dips' },
    desc: {
      ar: '3 صوصات إضافية تغمّس بيها أطراف البيتزا.',
      en: 'Three classic dipping sauces for your pizza crusts.',
    },
    price: 30,
    image: '/assets/addons/ketchup-dips.jpg',
    tag: { ar: 'إضافة', en: 'Add-on' },
  },
  {
    id: 'pizza-cola',
    category: 'pizza',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد مثالي جنب البيتزا السخنة.',
      en: 'Ice-cold refreshing cola for hot oven pizza.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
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
    image: '/assets/crispy/strips.webp',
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
    image: '/assets/crispy/burger.webp',
    tag: { ar: 'دبل قرمشة', en: 'Chef Pick' },
  },
  {
    id: 'crispy-loaded-fries',
    category: 'crispy',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'فرايز تشيدر وكرنشي', en: 'Loaded Crispy Fries' },
    desc: {
      ar: 'بطاطس متبّلة غرقانة صوص شيدر دافي وقطع فراخ مقرمشة وهالبينو.',
      en: 'Seasoned fries topped with melted cheddar, crispy bites, and jalapenos.',
    },
    price: 110,
    image: '/assets/crispy/loaded-fries.webp',
  },
  {
    id: 'crispy-coleslaw',
    category: 'crispy',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'كول سلو كريمي طازج', en: 'Fresh Creamy Coleslaw' },
    desc: {
      ar: 'سلطة كرنب وجزر كريمية باردة تكسر القرمشة.',
      en: 'Crisp shredded cabbage and carrot in cool creamy dressing.',
    },
    price: 35,
    image: '/assets/addons/coleslaw.jpg',
    tag: { ar: 'إضافة', en: 'Add-on' },
  },
  {
    id: 'crispy-dips',
    category: 'crispy',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'كاتشب وتومية وشيدر', en: 'Ketchup, Garlic & Cheddar Dips' },
    desc: {
      ar: 'تشكيلة صوصات للتغميس جنب الستربس والبطاطس.',
      en: 'Three tasty dipping cups for tenders and fries.',
    },
    price: 30,
    image: '/assets/addons/ketchup-dips.jpg',
  },
  {
    id: 'crispy-cola',
    category: 'crispy',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد ومنعش يكمّل بوكس الكرنشي.',
      en: 'Ice-cold refreshing cola soft drink.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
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
    isAddon: true,
    name: { ar: 'أرز صيادية إسكندراني', en: 'Alexandria Sayadeya Rice' },
    desc: {
      ar: 'أرز بني بالبصل المكرمل وتوابل البحر ورشة صنوبر محمص.',
      en: 'Caramelized onion spiced rice finished with toasted pine nuts.',
    },
    price: 55,
    image: '/assets/seafood/sayadeya.webp',
  },
  {
    id: 'seafood-tahina',
    category: 'seafood',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'سلطة طحينة بالليمون', en: 'Lemon Tahina Dip' },
    desc: {
      ar: 'طحينة سمسم ناعمة بالليمون والكمون تكمّل السمك والجمبري.',
      en: 'Silky lemon-cumin tahina made for fresh seafood.',
    },
    price: 35,
    image: '/assets/menu/tahina.webp',
    tag: { ar: 'الأكثر إضافة', en: 'Popular' },
  },
  {
    id: 'seafood-cola',
    category: 'seafood',
    subTab: 'sides',
    isAddon: true,
    name: { ar: 'بيبسي بارد بالثلج', en: 'Chilled Cola' },
    desc: {
      ar: 'مشروب غازي بارد ومنعش جنب وجبة السي فود.',
      en: 'Ice-cold refreshing cola soft drink.',
    },
    price: 35,
    image: '/assets/addons/cola.jpg',
    tag: { ar: 'منعش', en: 'Chilled' },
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
    id: 'gelato-sunset-box',
    category: 'gelato',
    subTab: 'main',
    name: { ar: 'بوكس جيلاتي للمشاركة', en: 'Sunset Sharing Box' },
    desc: {
      ar: 'تشكيلة نكهات موسمية باردة مناسبة للّمة والعيلة.',
      en: 'Assorted seasonal gelato scoops packed for sharing.',
    },
    price: 220,
    image: '/assets/gelato/sunset-box.webp',
    tag: { ar: 'للمشاركة', en: 'Sharing' },
  },
  {
    id: 'gelato-waffle',
    category: 'gelato',
    subTab: 'sides',
    isAddon: true,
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
    isAddon: true,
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
  if (mode === 'both') {
    return DEMO_CATEGORIES;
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

export function getSearchableItemsForSession(
  category: HeroDemoCategoryKey,
  venueMode: VenueMode
): DemoMenuItem[] {
  const base = DEMO_MENU_ITEMS.filter((item) => item.category === category);
  if (venueMode === 'both' && category !== 'cafe') {
    const cafeExtras = DEMO_MENU_ITEMS.filter((item) => item.category === 'cafe').slice(0, 4);
    return [...base, ...cafeExtras];
  }
  return base;
}

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '');
}

export function filterDemoMenuItems(items: DemoMenuItem[], query: string): DemoMenuItem[] {
  const needle = normalizeSearchText(query);
  if (!needle) return items;

  return items.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.name.ar} ${item.name.en} ${item.desc.ar} ${item.desc.en} ${item.tag?.ar || ''} ${item.tag?.en || ''}`
    );
    return haystack.includes(needle);
  });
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

export function formatLiveClock(date: Date = new Date()): string {
  const hours = date.getHours() % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export const MAX_MULTI_SPECIALTIES = 3;

export function toggleSpecialtySelection(
  current: HeroDemoCategoryKey[],
  key: HeroDemoCategoryKey,
  max: number = MAX_MULTI_SPECIALTIES
): { next: HeroDemoCategoryKey[]; hitLimit: boolean; hitMin: boolean } {
  const exists = current.includes(key);
  if (exists) {
    // Keep at least one specialty selected so the live preview is never empty.
    if (current.length <= 1) {
      return { next: current, hitLimit: false, hitMin: true };
    }
    return { next: current.filter((k) => k !== key), hitLimit: false, hitMin: false };
  }
  if (current.length >= max) {
    return { next: current, hitLimit: true, hitMin: false };
  }
  return { next: [...current, key], hitLimit: false, hitMin: false };
}

export function getSearchableItemsForSelection(
  selectedCategories: HeroDemoCategoryKey[],
  venueMode: VenueMode
): DemoMenuItem[] {
  const seen = new Set<string>();
  const result: DemoMenuItem[] = [];

  for (const cat of selectedCategories) {
    for (const item of DEMO_MENU_ITEMS) {
      if (item.category === cat && !seen.has(item.id)) {
        seen.add(item.id);
        result.push(item);
      }
    }
  }

  if (venueMode === 'both' && !selectedCategories.includes('cafe')) {
    const cafeExtras = DEMO_MENU_ITEMS.filter((item) => item.category === 'cafe').slice(0, 4);
    for (const item of cafeExtras) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        result.push(item);
      }
    }
  }

  return result;
}

export function getSmartUpsellsForCart(
  cartItemIds: string[],
  selectedCategories: HeroDemoCategoryKey[],
  limit: number = 3
): DemoMenuItem[] {
  const inCart = new Set(cartItemIds);
  const safeCats = selectedCategories.length > 0 ? selectedCategories : [DEFAULT_HERO_SPECIALTY];
  const cartItems = DEMO_MENU_ITEMS.filter((i) => inCart.has(i.id));
  const hasSavoryInCart = cartItems.some((i) => getDemoCategoryMeta(i.category).group === 'restaurant');
  const activeCats =
    cartItems.length > 0
      ? [...new Set(cartItems.map((i) => i.category))]
      : safeCats;

  const candidates: DemoMenuItem[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();

  const pushUnique = (item: DemoMenuItem) => {
    const key = item.name.ar;
    if (inCart.has(item.id) || seenIds.has(item.id) || seenNames.has(key)) return;
    // Never suggest savory dips/cola on a pure cafe/gelato cart
    const isSavoryItem = getDemoCategoryMeta(item.category).group === 'restaurant';
    if (cartItems.length > 0 && !hasSavoryInCart && isSavoryItem) return;
    seenIds.add(item.id);
    seenNames.add(key);
    candidates.push(item);
  };

  // Pass 1: Affordable quick add-ons from active cart categories (dips, drinks, fries, sides)
  const prioritizedPool = DEMO_MENU_ITEMS.filter((i) => activeCats.includes(i.category) && i.isAddon)
    .sort((a, b) => a.price - b.price);
  for (const item of prioritizedPool) pushUnique(item);

  // Pass 2: Any remaining add-ons from other selected categories
  const secondaryPool = DEMO_MENU_ITEMS.filter((i) => safeCats.includes(i.category) && i.isAddon)
    .sort((a, b) => a.price - b.price);
  for (const item of secondaryPool) pushUnique(item);

  // Pass 3: Classic sides from active categories (e.g. soup, croissant)
  const sidesPool = DEMO_MENU_ITEMS.filter(
    (i) => (activeCats.includes(i.category) || safeCats.includes(i.category)) && i.subTab === 'sides'
  ).sort((a, b) => a.price - b.price);
  for (const item of sidesPool) pushUnique(item);

  return candidates.slice(0, limit);
}

