import type { AppConfig, MenuCategory, MenuItem, OfferCombo } from '../types';
import {
  BRAND_AUTO_PRESET_KEY,
  buildLogoThemePreset,
  type LogoPalette,
} from './smhLogoTheme';
import {
  DEMO_CATEGORIES,
  DEMO_MENU_ITEMS,
  DEFAULT_HERO_SPECIALTY,
  MAX_MULTI_SPECIALTIES,
  getDemoCategoryMeta,
  getVenueModeLabel,
  type DemoMenuItem,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../data/smhDemoMenuData';

export const PREVIEW_LOGO_STORAGE_KEY = 'smh_preview_logo_v1';

const VALID_SPECIALTY_KEYS = new Set<HeroDemoCategoryKey>(
  DEMO_CATEGORIES.map((c) => c.key)
);

export function isValidSpecialtyKey(value: string | null | undefined): value is HeroDemoCategoryKey {
  if (!value) return false;
  return VALID_SPECIALTY_KEYS.has(value.trim() as HeroDemoCategoryKey);
}

export function parseSpecialtyList(raw: string | null | undefined): HeroDemoCategoryKey[] {
  if (!raw || !raw.trim()) return [];
  const seen = new Set<HeroDemoCategoryKey>();
  const out: HeroDemoCategoryKey[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim() as HeroDemoCategoryKey;
    if (VALID_SPECIALTY_KEYS.has(clean) && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= MAX_MULTI_SPECIALTIES) break;
    }
  }
  return out;
}

export function parseVenueMode(raw: string | null | undefined): VenueMode {
  if (raw === 'cafe' || raw === 'both' || raw === 'restaurant') return raw;
  return 'restaurant';
}

export function getDefaultPresetForSpecialty(key: HeroDemoCategoryKey): string {
  switch (key) {
    case 'seafood':
      return 'midnight-sea';
    case 'cafe':
      return 'espresso-lounge';
    case 'gelato':
      return 'gelato-soir';
    case 'pizza':
      return 'velvet-roma';
    case 'burger':
      return 'dark-noir';
    case 'crispy':
      return 'street-bold';
    case 'crepe':
      return 'warm-street';
    case 'waqid':
    default:
      return 'dark-grill';
  }
}

export function savePreviewLogoData(dataUrl: string | null, brandName?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (dataUrl && dataUrl.startsWith('data:image/')) {
      const payload = JSON.stringify({
        dataUrl,
        brand: (brandName || '').trim(),
      });
      window.sessionStorage.setItem(PREVIEW_LOGO_STORAGE_KEY, payload);
    } else {
      window.sessionStorage.removeItem(PREVIEW_LOGO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function loadPreviewLogoData(expectedBrand?: string | null): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PREVIEW_LOGO_STORAGE_KEY);
    if (!raw) return null;
    if (raw.startsWith('data:image/')) {
      return expectedBrand ? null : raw;
    }
    const parsed = JSON.parse(raw) as { dataUrl?: string; brand?: string };
    if (!parsed?.dataUrl || !parsed.dataUrl.startsWith('data:image/')) return null;
    const wanted = (expectedBrand || '').trim();
    const storedBrand = (parsed.brand || '').trim();
    // Only restore uploaded logo when it belongs to the exact requested brand (or both unnamed).
    if (wanted !== storedBrand) return null;
    return parsed.dataUrl;
  } catch {
    return null;
  }
}

export function clearPreviewLogoData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PREVIEW_LOGO_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

function getSpecialtyHeroCopy(
  specialties: HeroDemoCategoryKey[],
  venueMode: VenueMode
): { eyebrow: string; headline: string; subheadline: string; storyTitle: string; storyParagraph: string } {
  const metas = specialties.map((k) => getDemoCategoryMeta(k));
  const primary = metas[0];

  if (specialties.length === 1 && venueMode !== 'both') {
    const copyMap: Record<
      HeroDemoCategoryKey,
      { headline: string; subheadline: string; storyTitle: string; storyParagraph: string }
    > = {
      waqid: {
        headline: 'على الفحم البلدي… اطلبها سخنة في ثواني',
        subheadline: 'كفتة وكباب وريش بأسعار واضحة — اطلب على واتساب مباشرة.',
        storyTitle: 'نار هادية… وجودة باينة في كل سيخ',
        storyParagraph: 'أقسام مرتبة، أحجام وإضافات، وطلب واتساب منظّم بدون رسائل متكررة.',
      },
      burger: {
        headline: 'سماش فريش وبريوش… على مزاجك',
        subheadline: 'اختار برجر وإضافاتك، وابعت طلبك جاهز على واتساب.',
        storyTitle: 'قرمشة الأطراف وطراوة الجبنة في كل لقمة',
        storyParagraph: 'صور واضحة، إضافات سريعة، وسلة منظّمة لرفع متوسط الطلب.',
      },
      crepe: {
        headline: 'شاورما سوري وكريب سخن… في خطوة واحدة',
        subheadline: 'اختار الكريب أو الشاورما وإضافاتك وابعته فوراً على واتساب.',
        storyTitle: 'سريع للعميل… ومرتّب وقت الزحمة',
        storyParagraph: 'تنظيم واضح للاختيارات والإضافات يمنع التلخبط وقت الذروة.',
      },
      pizza: {
        headline: 'عجينة مخمّرة وموتزاريلا سايحة… من الفرن لبابك',
        subheadline: 'اختار البيتزا والمقبلات وشوف الإجمالي والتوصيل قبل التأكيد.',
        storyTitle: 'طعم الفرن الأصيل في واجهة سريعة',
        storyParagraph: 'أصناف ومقبلات وعروض واضحة تحوّل الزائر من الإعلان للطلب.',
      },
      crispy: {
        headline: 'فراخ كرنشي مقرمشة… توصل سخنة ومرتبة',
        subheadline: 'بوكسات ستربس وبرجر كرنشي وصوصات — اطلبها في ثواني.',
        storyTitle: 'قرمشة ذهبية وطلب أسهل على الموبايل',
        storyParagraph: 'بوكسات وإضافات مرتّبة تخلّي الاختيار أسرع بدون تشتيت.',
      },
      seafood: {
        headline: 'صيد البحر طازة يومياً… مشوي ومقلي',
        subheadline: 'قاروص وجمبري وكاليماري بأسعار واضحة وتوصيل لإسكندرية.',
        storyTitle: 'هوية ساحلية إسكندرانية تليق بصيد اليوم',
        storyParagraph: 'ألوان هادئة مستوحاة من البحر ومنيو واضح سهل التصفّح.',
      },
      cafe: {
        headline: 'قهوة مختصة ومخبوزات طازة… طلب سريع أو QR',
        subheadline: 'إسبريسو ولاتيه وكرواسون في واجهة رايقة وسريعة.',
        storyTitle: 'تجربة هادية على الموبايل والطاولة',
        storyParagraph: 'يدعم المنيو السريع وQR الطاولات والطلبات الجاهزة بوضوح.',
      },
      gelato: {
        headline: 'نكهات إسكندراني ووافل دافي… في لحظة',
        subheadline: 'اختار نكهاتك المفضلة وابعت طلبك فوراً على واتساب.',
        storyTitle: 'بهجة الألوان مع سهولة الطلب اليومي',
        storyParagraph: 'تصفح خفيف وصور واضحة تناسب محلات الجيلاتي والحلويات.',
      },
    };
    const chosen = copyMap[primary.key];
    return {
      eyebrow: `الإسكندرية · ${primary.label.ar} · معاينة حية`,
      ...chosen,
    };
  }

  const labelList = metas.map((m) => m.label.ar);
  const includesAutoCafe = venueMode === 'both' && !specialties.includes('cafe');
  const fullLabels = includesAutoCafe ? [...labelList, 'ركن الكافيه'] : labelList;
  const joined = fullLabels.join(' · ');
  const sensoryList =
    fullLabels.length === 2
      ? `${fullLabels[0]} و${fullLabels[1]}`
      : `${fullLabels.slice(0, -1).join('، ')} و${fullLabels[fullLabels.length - 1]}`;
  const hasCafeOrGelato = fullLabels.some((l) => /كافيه|جيلاتي|حلويات/.test(l));

  return {
    eyebrow: `الإسكندرية · ${joined}`,
    headline: hasCafeOrGelato
      ? `${sensoryList}… كلها طازة وجاهزة لطلبك`
      : `${sensoryList}… سخنة وطازة لحد باب بيتك`,
    subheadline: `اختار اللي نفسك فيه من (${joined}) في سلة واحدة وابعت طلبك في ثواني على واتساب.`,
    storyTitle: `كل اللي بتحبه… في مكان واحد`,
    storyParagraph: `تصفح سريع لكل أقسام (${joined}) واطلب مباشرة على واتساب بدون انتظار أو رسائل متكررة.`,
  };
}

function normalizeAssetPath(path: string | undefined): string {
  if (!path) return '';
  if (path.startsWith('/') || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return `/${path}`;
}

function roundToNearestFive(value: number): number {
  return Math.max(10, Math.round(value / 5) * 5);
}

function getSpecialtyModifiers(
  item: DemoMenuItem
): { sizes?: MenuItem['sizes']; addons?: MenuItem['addons'] } {
  const base = item.price;
  const isSide = item.subTab === 'sides';

  switch (item.category) {
    case 'pizza':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'عادي', price: base },
            { id: 'double', label: 'دبل (×2)', price: roundToNearestFive(base * 1.8) },
          ],
          addons: [
            { id: 'ketchup-dips', label: 'كاتشب وصوص رانش', price: 25, image: '/assets/addons/ketchup-dips.jpg' },
            { id: 'extra-mozz', label: 'موتزاريلا زيادة', price: 25 },
            { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
          ],
        };
      }
      return {
        sizes: [
          { id: 'medium', label: 'وسط (28 سم)', price: base },
          { id: 'large', label: 'كبير (33 سم)', price: roundToNearestFive(base * 1.3) },
          { id: 'family', label: 'عائلي (40 سم)', price: roundToNearestFive(base * 1.65) },
        ],
        addons: [
          { id: 'extra-mozz', label: 'موتزاريلا زيادة', price: 30 },
          { id: 'stuffed-crust', label: 'أطراف محشية جبنة', price: 40 },
          { id: 'ketchup-dips', label: 'كاتشب وصوص رانش وشيدر', price: 30, image: '/assets/addons/ketchup-dips.jpg' },
          { id: 'garlic-bread-side', label: 'عيش بالثوم جانبي', price: 45, image: '/assets/pizza/garlic-bread.webp' },
          { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
        ],
      };

    case 'burger':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'حجم وسط', price: base },
            { id: 'large', label: 'حجم كبير', price: roundToNearestFive(base * 1.55) },
          ],
          addons: [
            { id: 'ketchup-dips', label: 'كاتشب ومايونيز وشيدر', price: 25, image: '/assets/addons/ketchup-dips.jpg' },
            { id: 'fries-side', label: 'بطاطس مقرمشة زيادة', price: 45, image: '/assets/addons/fries.jpg' },
            { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
          ],
        };
      }
      return {
        sizes: [
          { id: 'single', label: 'سنجل', price: roundToNearestFive(base * 0.78) },
          { id: 'double', label: 'دبل', price: base },
          { id: 'triple', label: 'تريبل', price: roundToNearestFive(base * 1.28) },
        ],
        addons: [
          { id: 'extra-cheddar', label: 'جبنة شيدر زيادة', price: 20 },
          { id: 'ketchup-dips', label: 'كاتشب ومايو وشيدر', price: 30, image: '/assets/addons/ketchup-dips.jpg' },
          { id: 'fries-side', label: 'بطاطس مقرمشة ذهبية', price: 50, image: '/assets/addons/fries.jpg' },
          { id: 'onion-rings-side', label: 'حلقات بصل مقرمشة', price: 45, image: '/assets/burger/onion-rings.webp' },
          { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
        ],
      };

    case 'crepe':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'عادي', price: base },
            { id: 'double', label: 'دبل (×2)', price: roundToNearestFive(base * 1.75) },
          ],
          addons: [
            { id: 'toumeya-cup', label: 'علبة تومية إضافية', price: 20, image: '/assets/menu/toumeya.webp' },
            { id: 'fries-side', label: 'بطاطس مقرمشة', price: 45, image: '/assets/addons/fries.jpg' },
            { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
          ],
        };
      }
      return {
        sizes: [
          { id: 'regular', label: 'عادي', price: base },
          { id: 'super', label: 'سوبر / زيادة حشو', price: roundToNearestFive(base * 1.25) },
        ],
        addons: [
          { id: 'toumeya-cup', label: 'علبة تومية إضافية', price: 20, image: '/assets/menu/toumeya.webp' },
          { id: 'ketchup-dips', label: 'كاتشب وصوص شيدر', price: 25, image: '/assets/addons/ketchup-dips.jpg' },
          { id: 'fries-side', label: 'بطاطس مقرمشة', price: 45, image: '/assets/addons/fries.jpg' },
          { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
        ],
      };

    case 'crispy':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'حجم وسط', price: base },
            { id: 'large', label: 'حجم كبير', price: roundToNearestFive(base * 1.5) },
          ],
          addons: [
            { id: 'coleslaw-side', label: 'كول سلو كريمي', price: 30, image: '/assets/addons/coleslaw.jpg' },
            { id: 'ketchup-dips', label: 'كاتشب وتومية وشيدر', price: 25, image: '/assets/addons/ketchup-dips.jpg' },
            { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
          ],
        };
      }
      return {
        sizes: [
          { id: 'regular', label: 'وجبة عادية', price: base },
          { id: 'combo', label: 'كومبو + بطاطس وبيبسي', price: roundToNearestFive(base + 55) },
        ],
        addons: [
          { id: 'coleslaw-side', label: 'كول سلو كريمي', price: 35, image: '/assets/addons/coleslaw.jpg' },
          { id: 'ketchup-dips', label: 'كاتشب وتومية وشيدر', price: 30, image: '/assets/addons/ketchup-dips.jpg' },
          { id: 'toumeya-cup', label: 'علبة تومية إضافية', price: 20, image: '/assets/menu/toumeya.webp' },
          { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
        ],
      };

    case 'seafood':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'حجم وسط', price: base },
            { id: 'large', label: 'حجم كبير', price: roundToNearestFive(base * 1.45) },
          ],
          addons: [
            { id: 'tahina-cup', label: 'سلطة طحينة بالليمون', price: 35, image: '/assets/menu/tahina.webp' },
            { id: 'baladi-salad', label: 'سلطة بلدي طازة', price: 30, image: '/assets/menu/baladi-salad.webp' },
            { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
          ],
        };
      }
      return {
        sizes: [
          { id: 'half', label: 'نص كيلو / فرد', price: base },
          { id: 'kilo', label: 'كيلو كامل / مشاركة', price: roundToNearestFive(base * 1.85) },
        ],
        addons: [
          { id: 'tahina-cup', label: 'سلطة طحينة بالليمون', price: 35, image: '/assets/menu/tahina.webp' },
          { id: 'baladi-salad', label: 'سلطة بلدي طازة', price: 30, image: '/assets/menu/baladi-salad.webp' },
          { id: 'sayadeya-side', label: 'أرز صيادية إسكندراني', price: 55, image: '/assets/seafood/sayadeya.webp' },
          { id: 'baladi-bread', label: 'عيش بلدي سخن', price: 15, image: '/assets/menu/baladi-bread.webp' },
          { id: 'cola-side', label: 'بيبسي بارد بالثلج', price: 35, image: '/assets/addons/cola.jpg' },
        ],
      };

    case 'cafe':
      if (isSide) {
        return {
          sizes: [
            { id: 'single', label: 'قطعة واحدة', price: base },
            { id: 'pair', label: 'قطعتين (مشاركة)', price: roundToNearestFive(base * 1.85) },
          ],
          addons: [
            { id: 'belgian-choc', label: 'صوص شوكولاتة بلجيكي', price: 25 },
            { id: 'caramel-drizzle', label: 'صوص كراميل', price: 20 },
            { id: 'warm-up', label: 'تسخين خفيف قبل التسليم', price: 0 },
          ],
        };
      }
      return {
        sizes: [
          { id: 'regular', label: 'عادي (وسط)', price: base },
          { id: 'large', label: 'كبير (لارج)', price: roundToNearestFive(base + 20) },
        ],
        addons: [
          { id: 'extra-shot', label: 'شوت إسبريسو إضافي', price: 25 },
          { id: 'oat-milk', label: 'بديل حليب شوفان', price: 30 },
          { id: 'caramel-syrup', label: 'صوص كراميل', price: 15 },
          { id: 'croissant-side', label: 'كرواسون لوز طازج', price: 65, image: '/assets/cafe/croissant-almond.webp' },
        ],
      };

    case 'gelato':
      if (isSide) {
        return {
          sizes: [
            { id: 'regular', label: 'حجم عادي', price: base },
            { id: 'extra', label: 'مع بولة جيلاتي زيادة', price: roundToNearestFive(base + 35) },
          ],
          addons: [
            { id: 'lotus-sauce', label: 'صوص لوتس دافي', price: 20 },
            { id: 'pistachio-crush', label: 'فستق مجروش', price: 25 },
            { id: 'roasted-nuts', label: 'مكسرات محمصة', price: 20 },
          ],
        };
      }
      return {
        sizes: [
          { id: 'one-scoop', label: 'بولة واحدة', price: base },
          { id: 'two-scoops', label: 'بولتين', price: roundToNearestFive(base * 1.65) },
          { id: 'family-tub', label: 'كوب عائلي (500 جم)', price: roundToNearestFive(base * 3.1) },
        ],
        addons: [
          { id: 'lotus-sauce', label: 'صوص لوتس', price: 20 },
          { id: 'pistachio-crush', label: 'فستق مجروش', price: 25 },
          { id: 'roasted-nuts', label: 'مكسرات محمصة', price: 20 },
          { id: 'waffle-cone', label: 'كون وافل مقرمش', price: 15 },
        ],
      };

    case 'waqid':
    default:
      return {
        sizes: [
          { id: 'half', label: 'نص كيلو', price: base },
          { id: 'kilo', label: 'كيلو كامل', price: roundToNearestFive(base * 1.9) },
        ],
        addons: [
          { id: 'tahina-cup', label: 'علبة طحينة إضافية', price: 20, image: '/assets/menu/tahina.webp' },
          { id: 'baladi-salad', label: 'سلطة بلدي', price: 30, image: '/assets/menu/baladi-salad.webp' },
          { id: 'baladi-bread-2', label: '2 رغيف عيش بلدي سخن', price: 15, image: '/assets/menu/baladi-bread.webp' },
          { id: 'spicy-pepper', label: 'فلفل مشوي حار', price: 0, image: '/assets/menu/grilled-veg.webp' },
        ],
      };
  }
}

function demoItemToMenuItem(item: DemoMenuItem, categoryId: string, isPopular: boolean): MenuItem {
  const modifiers = getSpecialtyModifiers(item);
  return {
    id: item.id,
    categoryId,
    name: item.name.ar,
    desc: item.desc.ar,
    price: item.price,
    image: item.image,
    imageAlt: `${item.name.ar} — صورة تجريبية`,
    badge: item.tag?.ar || (item.isAddon ? 'إضافة سريعة' : isPopular ? 'الأكثر طلباً' : undefined),
    featured: isPopular,
    sizes: modifiers.sizes,
    addons: modifiers.addons,
  };
}

function buildComboOffers(
  selectedKeys: HeroDemoCategoryKey[],
  venueMode: VenueMode,
  baseConfig: AppConfig
): OfferCombo[] {
  const effectiveKeys: HeroDemoCategoryKey[] =
    venueMode === 'both' && !selectedKeys.includes('cafe')
      ? [...selectedKeys, 'cafe']
      : [...selectedKeys];

  const isWaqidSolo = effectiveKeys.length === 1 && effectiveKeys[0] === 'waqid';
  if (isWaqidSolo && baseConfig.offers?.combos?.length) {
    return baseConfig.offers.combos.map((combo) => ({
      ...combo,
      image: normalizeAssetPath(combo.image),
    }));
  }

  const firstItems = effectiveKeys
    .map((k) => DEMO_MENU_ITEMS.find((i) => i.category === k))
    .filter((i): i is DemoMenuItem => Boolean(i));

  if (firstItems.length === 0) return [];

  if (firstItems.length === 1) {
    const catKey = effectiveKeys[0];
    const catLabel = getDemoCategoryMeta(catKey).label.ar;
    const catItems = DEMO_MENU_ITEMS.filter((i) => i.category === catKey);
    const duoItems = catItems.slice(0, 2);
    const duoSum = duoItems.reduce((acc, item) => acc + item.price, 0);
    const duoPrice = Math.max(50, Math.round((duoSum * 0.88) / 5) * 5);

    const familyItems = catItems.slice(0, 3);
    const familySum =
      familyItems.reduce((acc, item) => acc + item.price, 0) +
      (catItems[0]?.price || 0);
    const familyPrice = Math.max(90, Math.round((familySum * 0.84) / 5) * 5);

    const soloCombos: OfferCombo[] = [
      {
        id: `demo-combo-${catKey}-duo`,
        name: `عرض الثنائي · ${catLabel}`,
        desc: `باقة تجريبية تجمع ${duoItems.map((p) => p.name.ar).join(' + ')} بسعر موفّر.`,
        price: duoPrice,
        originalPrice: duoSum,
        badge: 'الأكثر مبيعاً',
        image: duoItems[0].image,
        imageAlt: duoItems[0].name.ar,
        itemsIncluded: duoItems.map((p) => p.name.ar),
        expiresNote: 'عرض تجريبي للعرض فقط',
      },
    ];

    if (familyItems.length >= 2) {
      soloCombos.push({
        id: `demo-combo-${catKey}-family`,
        name: `باقة العيلة والصحاب · ${catLabel}`,
        desc: `تجميعة أكبر للمشاركة تشمل ${familyItems.map((p) => p.name.ar).join(' + ')} بضغطة واحدة.`,
        price: familyPrice,
        originalPrice: familySum,
        badge: 'وفّر أكتر',
        image: (familyItems[1] || familyItems[0]).image,
        imageAlt: (familyItems[1] || familyItems[0]).name.ar,
        itemsIncluded: [
          `2× ${familyItems[0].name.ar}`,
          ...familyItems.slice(1).map((p) => p.name.ar),
        ],
        expiresNote: 'عرض تجريبي للعرض فقط',
      });
    }

    return soloCombos;
  }

  // Keep savory food bundles strictly separate from coffee/gelato bundles
  const savoryKeys = effectiveKeys.filter((k) => getDemoCategoryMeta(k).group === 'restaurant');
  const sweetKeys = effectiveKeys.filter((k) => getDemoCategoryMeta(k).group === 'cafe');

  const savoryMains = savoryKeys
    .map((k) => DEMO_MENU_ITEMS.find((i) => i.category === k && i.subTab === 'main'))
    .filter((i): i is DemoMenuItem => Boolean(i));
  const savorySide = savoryKeys
    .flatMap((k) => DEMO_MENU_ITEMS.filter((i) => i.category === k && i.isAddon))
    .sort((a, b) => a.price - b.price)[0];

  const sweetItems = sweetKeys
    .flatMap((k) => DEMO_MENU_ITEMS.filter((i) => i.category === k))
    .slice(0, 2);

  const combos: OfferCombo[] = [];

  if (savoryMains.length >= 2) {
    const pickTwo = savoryMains.slice(0, 2);
    const bundleItems = savorySide ? [...pickTwo, savorySide] : pickTwo;
    const sum = bundleItems.reduce((acc, item) => acc + item.price, 0);
    const offerPrice = Math.max(60, Math.round((sum * 0.9) / 5) * 5);
    combos.push({
      id: `demo-combo-savory-${savoryKeys.slice(0, 2).join('-')}`,
      name: `ميكس ${getDemoCategoryMeta(savoryKeys[0]).label.ar} × ${getDemoCategoryMeta(savoryKeys[1]).label.ar}`,
      desc: `وجبة متناسقة تجمع ${bundleItems.map((p) => p.name.ar).join(' + ')} في طلب واحد.`,
      price: offerPrice,
      originalPrice: sum,
      badge: 'كومبو الأكل',
      image: pickTwo[0].image,
      imageAlt: pickTwo[0].name.ar,
      itemsIncluded: bundleItems.map((p) => p.name.ar),
    });
  } else if (savoryMains.length === 1) {
    const main = savoryMains[0];
    const extras = DEMO_MENU_ITEMS.filter((i) => i.category === savoryKeys[0] && i.isAddon).slice(0, 2);
    const bundleItems = [main, ...extras];
    const sum = bundleItems.reduce((acc, item) => acc + item.price, 0);
    const offerPrice = Math.max(60, Math.round((sum * 0.9) / 5) * 5);
    combos.push({
      id: `demo-combo-savory-solo-${savoryKeys[0]}`,
      name: `وجبة ${getDemoCategoryMeta(savoryKeys[0]).label.ar} الكاملة`,
      desc: `تجمع ${bundleItems.map((p) => p.name.ar).join(' + ')} بسعر موفّر.`,
      price: offerPrice,
      originalPrice: sum,
      badge: 'وجبة متكاملة',
      image: main.image,
      imageAlt: main.name.ar,
      itemsIncluded: bundleItems.map((p) => p.name.ar),
    });
  }

  if (sweetItems.length >= 2) {
    const sumSweet = sweetItems.reduce((acc, item) => acc + item.price, 0);
    const offerSweet = Math.max(50, Math.round((sumSweet * 0.88) / 5) * 5);
    combos.push({
      id: `demo-combo-sweet-${sweetKeys.join('-')}`,
      name: sweetKeys.includes('gelato') && sweetKeys.includes('cafe')
        ? 'باقة القهوة والجيلاتي'
        : sweetKeys.includes('gelato')
          ? 'ركن الجيلاتي والحلو'
          : 'باقة القهوة والمخبوزات',
      desc: `استمتع بـ ${sweetItems.map((p) => p.name.ar).join(' + ')} بعد الأكل أو كطلب لوحده.`,
      price: offerSweet,
      originalPrice: sumSweet,
      badge: 'ركن الحلو والقهوة',
      image: sweetItems[0].image,
      imageAlt: sweetItems[0].name.ar,
      itemsIncluded: sweetItems.map((p) => p.name.ar),
    });
  } else if (savoryMains.length >= 2) {
    const thirdPool = savoryKeys
      .flatMap((k) => DEMO_MENU_ITEMS.filter((i) => i.category === k && i.isAddon))
      .slice(0, 2);
    const bigBundle = [...savoryMains.slice(0, 2), ...thirdPool].slice(0, 4);
    const sumBig = bigBundle.reduce((acc, item) => acc + item.price, 0);
    const offerBig = Math.max(80, Math.round((sumBig * 0.86) / 5) * 5);
    combos.push({
      id: 'demo-combo-savory-sharing',
      name: 'باقة العيلة بالإضافات (مثال)',
      desc: `اجمع بين ${bigBundle.map((p) => p.name.ar).join(' + ')} بضغطة واحدة.`,
      price: offerBig,
      originalPrice: sumBig,
      badge: 'للمشاركة',
      image: (savoryMains[1] || savoryMains[0]).image,
      imageAlt: (savoryMains[1] || savoryMains[0]).name.ar,
      itemsIncluded: bigBundle.map((p) => p.name.ar),
    });
  }

  return combos;
}

export function composeSpecialtyAppConfig(
  baseConfig: AppConfig,
  options: {
    specialties: HeroDemoCategoryKey[];
    venueMode: VenueMode;
    brandName?: string | null;
    logoUrl?: string | null;
    logoPalette?: LogoPalette | null;
  }
): AppConfig {
  const safeKeys: HeroDemoCategoryKey[] =
    options.specialties.length > 0 ? options.specialties.slice(0, MAX_MULTI_SPECIALTIES) : [DEFAULT_HERO_SPECIALTY];
  const primaryMeta = getDemoCategoryMeta(safeKeys[0]);
  const isMulti = safeKeys.length > 1 || (options.venueMode === 'both' && !safeKeys.includes('cafe'));
  const defaultBrand = isMulti
    ? options.venueMode === 'both'
      ? 'اسم مكانك'
      : 'اسم مطعمك'
    : primaryMeta.defaultBrand.ar;

  const finalBrand = (options.brandName || '').trim() || defaultBrand;
  const heroCopy = getSpecialtyHeroCopy(safeKeys, options.venueMode);

  const effectiveCategories: HeroDemoCategoryKey[] =
    options.venueMode === 'both' && !safeKeys.includes('cafe')
      ? [...safeKeys, 'cafe']
      : [...safeKeys];

  const isWaqidSolo = effectiveCategories.length === 1 && effectiveCategories[0] === 'waqid';

  let categories: MenuCategory[];
  let items: MenuItem[];

  if (isWaqidSolo && baseConfig.menu?.categories?.length && baseConfig.menu?.items?.length) {
    categories = baseConfig.menu.categories.map((c) => ({
      ...c,
      bannerImage: c.bannerImage ? normalizeAssetPath(c.bannerImage) : c.bannerImage,
    }));
    items = baseConfig.menu.items.map((item) => ({
      ...item,
      image: normalizeAssetPath(item.image),
      addons: item.addons?.map((addon) => ({
        ...addon,
        image: addon.image ? normalizeAssetPath(addon.image) : addon.image,
      })),
    }));
  } else {
    categories = effectiveCategories.map((key) => {
      const meta = getDemoCategoryMeta(key);
      return {
        id: `cat-${key}`,
        name: key === 'cafe' && options.venueMode === 'both' && !safeKeys.includes('cafe')
          ? 'ركن الكافيه والمخبوزات'
          : meta.label.ar,
        description: meta.tagline.ar,
        bannerImage: meta.heroImage,
        bannerAlt: meta.label.ar,
      };
    });

    items = [];
    const maxFeaturedPerCategory = effectiveCategories.length === 1 ? 4 : 2;
    for (const key of effectiveCategories) {
      if (key === 'waqid' && baseConfig.menu?.items?.length) {
        const realGrillItems = baseConfig.menu.items.filter((i) => i.categoryId === 'grill');
        realGrillItems.forEach((item, index) => {
          items.push({
            ...item,
            id: `waqid-rich-${item.id}`,
            categoryId: 'cat-waqid',
            image: normalizeAssetPath(item.image),
            featured: index < maxFeaturedPerCategory,
            addons: item.addons?.map((addon) => ({
              ...addon,
              image: addon.image ? normalizeAssetPath(addon.image) : addon.image,
            })),
          });
        });
        // Include authentic grill sides & chilled drink so upsells in cart always stay relevant
        const grillSides = DEMO_MENU_ITEMS.filter((i) => i.category === 'waqid' && i.isAddon);
        grillSides.forEach((side) => {
          items.push(demoItemToMenuItem(side, 'cat-waqid', false));
        });
        continue;
      }

      const catItems = DEMO_MENU_ITEMS.filter((i) => i.category === key);
      catItems.forEach((item, index) => {
        const isSmallAddon = Boolean(item.isAddon) && item.price <= 40;
        const isFeatured = !isSmallAddon && index < maxFeaturedPerCategory;
        items.push(demoItemToMenuItem(item, `cat-${key}`, isFeatured));
      });
    }
  }

  const combos = buildComboOffers(safeKeys, options.venueMode, baseConfig);
  const presetKey = getDefaultPresetForSpecialty(primaryMeta.key);
  const hasLogoPalette = Boolean(options.logoPalette && options.logoPalette.accent);
  const mergedPresets = hasLogoPalette
    ? {
        [BRAND_AUTO_PRESET_KEY]: buildLogoThemePreset(options.logoPalette!),
        ...baseConfig.theme.presets,
      }
    : baseConfig.theme.presets;
  const activePresetKey = hasLogoPalette
    ? BRAND_AUTO_PRESET_KEY
    : baseConfig.theme.presets[presetKey]
    ? presetKey
    : baseConfig.theme.preset;

  const labelJoined = effectiveCategories.map((k) => getDemoCategoryMeta(k).label.ar).join(' · ');

  // Conversion-psychology flow:
  // Desire (hero) -> Micro-trust (trust) -> Social anchor (featured) -> Value anchor (offers)
  // -> Frictionless order (menu) -> Cost clarity (delivery) -> Objection killer (faq) -> Brand reinforcement (story).
  // Never show stale or mismatched reviews from another business on dynamic/combo pages.
  const sections = [
    'hero',
    'trust',
    'featured',
    'offers',
    'menu',
    'delivery',
    'faq',
    'story',
  ];

  const latinByKey: Record<HeroDemoCategoryKey, string> = {
    waqid: 'GRILL',
    burger: 'BURGER',
    crepe: 'CREPE & SHAWARMA',
    pizza: 'PIZZA',
    crispy: 'CRISPY',
    seafood: 'SEAFOOD',
    cafe: 'CAFE',
    gelato: 'GELATO',
  };
  const cleanLatinName = options.brandName?.trim()
    ? ''
    : isMulti
    ? ''
    : latinByKey[primaryMeta.key];

  const dynamicSearchSamples = items.slice(0, 2).map((i) => i.name).join('، ');
  const isGrillOnly = safeKeys.length === 1 && safeKeys[0] === 'waqid' && options.venueMode !== 'both';
  const freshSubtitle = isGrillOnly
    ? 'بتتشوي على الفحم وقت الطلب'
    : 'تجهيز طازة وقت الطلب حسب اختيارك';
  const storyQuote = isGrillOnly
    ? 'الفحم هو الوصفة.'
    : options.venueMode === 'both'
      ? 'منيو واحد… يجمع كل أقسام مكانك.'
      : 'طعم مكانك وهويتك… في تجربة واحدة سريعة.';

  const trustBar = (baseConfig.trustBar || []).map((tb) =>
    tb.id === 'fresh'
      ? {
          ...tb,
          title: isGrillOnly ? 'خامات طازة' : 'تجهيز وقت الطلب',
          subtitle: freshSubtitle,
        }
      : tb
  );

  const faqItems = (baseConfig.faq?.items || []).map((item) =>
    item.id === 'faq-4'
      ? {
          ...item,
          question: 'ممكن أكتب ملاحظة أو تعديل خاص مع طلبي؟',
          answer: 'أكيد! كل صنف فيه خانة ملاحظات وإضافات تكتب فيها أي تفاصيل تحبها قبل إرسال الطلب على واتساب.',
        }
      : item
  );

  return {
    ...baseConfig,
    sections,
    business: {
      ...baseConfig.business,
      mode: 'order',
      name: finalBrand,
      latinName: cleanLatinName,
      establishedYear:
        safeKeys.length === 1 && safeKeys[0] === 'waqid' && !options.brandName?.trim()
          ? baseConfig.business.establishedYear
          : undefined,
      logo: options.logoUrl || undefined,
      logoSurface: options.logoPalette?.logoSurface,
      badgeNote: 'نموذج تفاعلي تجريبي من SMH — جميع الأسعار والأصناف والصور للعرض فقط.',
      tagline: `${getVenueModeLabel(options.venueMode, 'ar')} · ${labelJoined}`,
      description: heroCopy.subheadline,
      businessType: `${getVenueModeLabel(options.venueMode, 'ar')} (${labelJoined})`,
      city: 'الإسكندرية',
      areaHighlight: 'سموحة · كفر عبده · لوران · ميامي',
      story: {
        ...baseConfig.business.story,
        eyebrow: 'قصة تجربة العميل',
        title: heroCopy.storyTitle,
        paragraphs: [heroCopy.storyParagraph],
        quote: storyQuote,
        stats: [],
        image: primaryMeta.heroImage,
        imageAlt: heroCopy.storyTitle,
      },
    },
    trustBar,
    theme: {
      ...baseConfig.theme,
      preset: activePresetKey,
      presets: mergedPresets,
    },
    announcement: {
      ...baseConfig.announcement,
      enabled: true,
      text: `معاينة حية باسم «${finalBrand}» · أقسام: ${labelJoined} (أسعار وبيانات تجريبية للعرض فقط)`,
      code: undefined,
      ctaText: 'تصفح المنيو',
      ctaTarget: '#menu',
    },
    hero: {
      ...baseConfig.hero,
      eyebrow: heroCopy.eyebrow,
      headline: heroCopy.headline,
      subheadline: heroCopy.subheadline,
      image: primaryMeta.heroImage,
      imageAlt: `${finalBrand} — ${labelJoined}`,
      primaryCta: 'ابدأ الطلب الآن',
      secondaryCta: 'تصفح الأقسام',
      secondaryCtaTarget: '#menu',
      trustNote: 'بيانات وأسعار تجريبية للعرض فقط — جاهز لتخصيص هويتك وأصنافك الحقيقية.',
    },
    menu: {
      categories,
      items,
    },
    offers: {
      ...baseConfig.offers,
      sectionTitle: isMulti ? 'باقات التجميع (مثال)' : 'عروض توفّر عليك (مثال)',
      sectionSubtitle: 'وفّر أكتر مع باقات جاهزة للطلب بضغطة واحدة.',
      promoCodes: [],
      combos,
      promoBanner: undefined,
    },
    delivery: {
      ...baseConfig.delivery,
      zones: [
        { id: 'smouha', name: 'سموحة', fee: 25, eta: '30–40 دقيقة', active: true },
        { id: 'kafr-abdou', name: 'كفر عبده', fee: 25, eta: '25–35 دقيقة', active: true },
        { id: 'louran', name: 'لوران', fee: 30, eta: '35–45 دقيقة', active: true },
        { id: 'miami', name: 'ميامي', fee: 35, eta: '40–50 دقيقة', active: true },
        { id: 'glim', name: 'جليم وستانلي', fee: 30, eta: '30–40 دقيقة', active: true },
      ],
    },
    faq: {
      ...baseConfig.faq,
      items: faqItems,
    },
    social_proof: {
      ...baseConfig.social_proof,
      reviews: [],
    },
    ui: {
      ...baseConfig.ui,
      searchPlaceholder: dynamicSearchSamples
        ? `دوّر في المنيو... ${dynamicSearchSamples}`
        : 'دوّر في المنيو...',
    },
    seo: {
      ...baseConfig.seo,
      title: `${finalBrand} — معاينة ${labelJoined}`,
      description: heroCopy.subheadline,
      ogImage: primaryMeta.heroImage,
      servesCuisine: labelJoined,
    },
    ctaBanner: {
      ...baseConfig.ctaBanner,
      headline: options.venueMode === 'cafe' ? 'جاهز تطلب قهوتك النهاردة؟' : 'جاهز تطلب النهاردة؟',
      subheadline: `اختار من (${labelJoined}) ووصل طلبك على واتساب في ثواني — والتوصيل مجاني فوق 300 ج.`,
      image: primaryMeta.heroImage,
      imageAlt: finalBrand,
    },
  };
}

export const SPECIALTY_GALLERY_ITEMS = DEMO_CATEGORIES.map((meta) => ({
  key: meta.key,
  previewSample: meta.previewSample,
  label: meta.label,
  tagline: meta.tagline,
  heroImage: meta.heroImage,
  itemCount: DEMO_MENU_ITEMS.filter((i) => i.category === meta.key).length,
  group: meta.group,
  preset: getDefaultPresetForSpecialty(meta.key),
}));
