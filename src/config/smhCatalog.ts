export type SampleKey = 'waqid' | 'seafood' | 'gelato' | 'cafe' | 'clinic' | 'fashion';
export type SmhCatalogGroup = 'all' | 'food' | 'booking' | 'retail';

export interface SmhProductMeta {
  key: SampleKey;
  url: string;
  name: string;
  latinName: string;
  category: string;
  group: Exclude<SmhCatalogGroup, 'all'>;
  mode: 'order' | 'booking';
  heroImage: string;
  defaultPreset: string;
  city: string;
  tagline: string;
}

export const SMH_CATALOG: SmhProductMeta[] = [
  {
    key: 'waqid',
    url: '/config.json',
    name: 'وقيد',
    latinName: 'WAQID',
    category: 'مطعم مشويات على الفحم',
    group: 'food',
    mode: 'order',
    heroImage: 'assets/menu/hero.webp',
    defaultPreset: 'dark-grill',
    city: 'الإسكندرية',
    tagline: 'تجربة فحم داكنة فاخرة للبرجر والمشويات وطلب سريع عبر واتساب.',
  },
  {
    key: 'seafood',
    url: '/config.seafood.example.json',
    name: 'مرسى بحري',
    latinName: 'MARSA BAHRY',
    category: 'مطعم مأكولات بحرية إسكندراني',
    group: 'food',
    mode: 'order',
    heroImage: 'assets/seafood/hero.webp',
    defaultPreset: 'midnight-sea',
    city: 'الإسكندرية',
    tagline: 'هوية بحرية ليلية فاخرة بدرجات الفيروز والذهب وأسعار الكيلو.',
  },
  {
    key: 'gelato',
    url: '/config.gelato.example.json',
    name: 'جيلاتي الكورنيش',
    latinName: 'GELATI EL CORNICHE',
    category: 'محل جيلاتي وحلويات إسكندراني',
    group: 'food',
    mode: 'order',
    heroImage: 'assets/gelato/hero.webp',
    defaultPreset: 'gelato-soir',
    city: 'الإسكندرية',
    tagline: 'هوية سهرة راقية بدرجات الفستق والوردي مخصصة للحلويات والجيلاتي.',
  },
  {
    key: 'cafe',
    url: '/config.cafe.example.json',
    name: 'سُكّر وقهوة',
    latinName: 'SUKKAR & QAHWA',
    category: 'كافيه وحلويات',
    group: 'food',
    mode: 'order',
    heroImage: 'assets/cafe/hero.webp',
    defaultPreset: 'espresso-lounge',
    city: 'الإسكندرية',
    tagline: 'لاونج إسبريسو ليلي دافئ للكافيهات المختصة والمخبوزات ومنيو QR للطاولات.',
  },
  {
    key: 'clinic',
    url: '/config.clinic.example.json',
    name: 'نور دينتال',
    latinName: 'NOUR DENTAL',
    category: 'عيادة أسنان وتجميل',
    group: 'booking',
    mode: 'booking',
    heroImage: 'assets/clinic/hero.webp',
    defaultPreset: 'minimal-clean',
    city: 'الإسكندرية',
    tagline: 'صفحة خدمات وحجز مواعيد مباشرة للعيادات والصالونات بدون سلة تسوق.',
  },
  {
    key: 'fashion',
    url: '/config.fashion.example.json',
    name: 'فَرِيد ستور',
    latinName: 'FAREED DROP',
    category: 'متجر ملابس كاجوال',
    group: 'retail',
    mode: 'order',
    heroImage: 'assets/fashion/hero.webp',
    defaultPreset: 'street-bold',
    city: 'الإسكندرية',
    tagline: 'أسلوب جريء وحديث لبراندات الملابس والإصدارات المحدودة (Drops).',
  },
];

export const SMH_SAMPLE_URLS: Record<SampleKey, string> = SMH_CATALOG.reduce(
  (acc, item) => {
    acc[item.key] = item.url;
    return acc;
  },
  {} as Record<SampleKey, string>
);

export function isValidSampleKey(value: string | null | undefined): value is SampleKey {
  if (!value) return false;
  return SMH_CATALOG.some((item) => item.key === value);
}

export function getSmhProduct(key: SampleKey): SmhProductMeta {
  return SMH_CATALOG.find((item) => item.key === key) || SMH_CATALOG[0];
}

/**
 * Centralized SMH agency contact metadata (single source of truth).
 */
export const SMH_AGENCY_META = {
  brandName: 'SMH Digital Solutions',
  shortName: 'SMH',
  whatsapp: '01024235205',
  phoneDisplay: '01024235205',
};

