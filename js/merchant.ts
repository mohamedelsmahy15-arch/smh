import type { AppConfig, MenuItem } from '../src/types';

export interface QrUrlOptions {
  table?: string;
  source?: string;
  demo?: string;
  theme?: string;
  specialties?: string[];
  venue?: string;
  brand?: string;
}

export function buildQrTargetUrl(baseUrl: string, options: QrUrlOptions = {}): string {
  const cleanBase = String(baseUrl || '').trim() || 'https://example.com/';
  let parsed: URL;
  try {
    parsed = new URL(cleanBase);
  } catch {
    parsed = new URL('https://example.com/');
  }

  const source = String(options.source || 'qr_menu').trim();
  const table = String(options.table || '').trim();
  const demo = String(options.demo || '').trim();
  const theme = String(options.theme || '').trim();
  const specialties = Array.isArray(options.specialties)
    ? options.specialties.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  const venue = String(options.venue || '').trim();
  const brand = String(options.brand || '').trim();

  if (demo && (demo !== 'waqid' || specialties.length > 0)) {
    parsed.searchParams.set('demo', demo);
  } else {
    parsed.searchParams.delete('demo');
  }
  if (specialties.length > 0) {
    parsed.searchParams.set('specialties', specialties.join(','));
    if (venue) {
      parsed.searchParams.set('venue', venue);
    }
  }
  if (brand) {
    parsed.searchParams.set('brand', brand);
  }
  if (theme) {
    parsed.searchParams.set('theme', theme);
  } else {
    parsed.searchParams.delete('theme');
  }
  if (source) {
    parsed.searchParams.set('utm_source', source);
  }
  if (table) {
    parsed.searchParams.set('table', table);
  } else {
    parsed.searchParams.delete('table');
  }
  parsed.searchParams.delete('hub');
  parsed.hash = 'menu';
  return parsed.toString();
}

export function buildDemoShareUrl(
  baseUrl: string,
  demoKey: string,
  themeKey?: string,
  extra?: { specialties?: string[]; venue?: string; brand?: string }
): string {
  const cleanBase = String(baseUrl || '').trim() || 'https://example.com/';
  let parsed: URL;
  try {
    parsed = new URL(cleanBase);
  } catch {
    parsed = new URL('https://example.com/');
  }
  parsed.search = '';
  parsed.hash = '';
  const specialties = Array.isArray(extra?.specialties)
    ? extra!.specialties.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  const venue = String(extra?.venue || '').trim();
  const brand = String(extra?.brand || '').trim();

  if (demoKey && (demoKey !== 'waqid' || specialties.length > 0)) {
    parsed.searchParams.set('demo', demoKey);
  }
  if (specialties.length > 0) {
    parsed.searchParams.set('specialties', specialties.join(','));
    if (venue) {
      parsed.searchParams.set('venue', venue);
    }
  }
  if (brand) {
    parsed.searchParams.set('brand', brand);
  }
  if (themeKey) {
    parsed.searchParams.set('theme', themeKey);
  }
  return parsed.toString();
}

export function buildMerchantHubUrl(
  baseUrl: string,
  demoKey: string,
  hubMode: 'smh' | 'merchant' = 'merchant'
): string {
  const cleanBase = String(baseUrl || '').trim() || 'https://example.com/';
  let parsed: URL;
  try {
    parsed = new URL(cleanBase);
  } catch {
    parsed = new URL('https://example.com/');
  }
  parsed.search = '';
  parsed.hash = '';
  parsed.searchParams.set('hub', hubMode);
  if (demoKey && demoKey !== 'waqid') {
    parsed.searchParams.set('demo', demoKey);
  }
  return parsed.toString();
}

export interface MerchantItemPatch {
  name?: string;
  price?: number;
  desc?: string;
  badge?: string;
  image?: string;
  soldOut?: boolean;
  featured?: boolean;
  categoryId?: string;
}

export function applyMerchantItemPatch(
  config: AppConfig,
  itemId: string,
  patch: MerchantItemPatch
): AppConfig {
  const nextItems = config.menu.items.map((item) => {
    if (item.id !== itemId) return item;
    const nextPrice =
      typeof patch.price === 'number' && Number.isFinite(patch.price) && patch.price >= 0
        ? Math.round(patch.price)
        : item.price;

    // Keep first size price synced when editing base price of a multi-size item
    const nextSizes =
      patch.price !== undefined && Array.isArray(item.sizes) && item.sizes.length > 0 && nextPrice !== item.price
        ? item.sizes.map((s, idx) => (idx === 0 ? { ...s, price: nextPrice } : s))
        : item.sizes;

    return {
      ...item,
      name: patch.name !== undefined ? patch.name : item.name,
      price: nextPrice,
      desc: patch.desc !== undefined ? patch.desc : item.desc,
      badge: patch.badge !== undefined ? patch.badge : item.badge,
      image: patch.image !== undefined ? patch.image : item.image,
      soldOut: patch.soldOut !== undefined ? patch.soldOut : item.soldOut,
      featured: patch.featured !== undefined ? patch.featured : item.featured,
      categoryId: patch.categoryId !== undefined ? patch.categoryId : item.categoryId,
      sizes: nextSizes,
    };
  });

  return {
    ...config,
    menu: {
      ...config.menu,
      items: nextItems,
    },
  };
}

/**
 * Update a specific size price on a multi-size menu item and sync item.price to the minimum size price.
 */
export function applyMerchantSizePricePatch(
  config: AppConfig,
  itemId: string,
  sizeId: string,
  price: number
): AppConfig {
  const safePrice = Number.isFinite(price) && price >= 0 ? Math.round(price) : 0;
  const nextItems = config.menu.items.map((item) => {
    if (item.id !== itemId || !Array.isArray(item.sizes) || item.sizes.length === 0) return item;
    const nextSizes = item.sizes.map((s) => (s.id === sizeId ? { ...s, price: safePrice } : s));
    const minPrice = Math.min(...nextSizes.map((s) => Number(s.price || 0)));
    return {
      ...item,
      price: minPrice,
      sizes: nextSizes,
    };
  });
  return {
    ...config,
    menu: {
      ...config.menu,
      items: nextItems,
    },
  };
}

export function addMerchantItem(
  config: AppConfig,
  input: {
    name: string;
    price: number;
    categoryId: string;
    desc?: string;
    badge?: string;
    image?: string;
  }
): AppConfig {
  const safeName = String(input.name || '').trim();
  const safePrice = Number.isFinite(input.price) && input.price >= 0 ? Math.round(input.price) : 0;
  const fallbackCat = config.menu.categories[0]?.id || 'default';
  const catId = config.menu.categories.some((c) => c.id === input.categoryId)
    ? input.categoryId
    : fallbackCat;

  const existingIds = new Set(config.menu.items.map((i) => i.id));
  let id = `item-${Date.now().toString(36)}`;
  let suffix = 1;
  while (existingIds.has(id)) {
    id = `item-${Date.now().toString(36)}-${suffix++}`;
  }

  const newItem: MenuItem = {
    id,
    categoryId: catId,
    name: safeName || 'صنف جديد',
    desc: String(input.desc || '').trim(),
    price: safePrice,
    image: String(input.image || '').trim(),
    badge: String(input.badge || '').trim(),
    featured: false,
    soldOut: false,
    sizes: [],
    addons: [],
  };

  return {
    ...config,
    menu: {
      ...config.menu,
      items: [newItem, ...config.menu.items],
    },
  };
}

export function removeMerchantItem(config: AppConfig, itemId: string): AppConfig {
  return {
    ...config,
    menu: {
      ...config.menu,
      items: config.menu.items.filter((i) => i.id !== itemId),
    },
  };
}

export function applyMerchantBusinessPatch(
  config: AppConfig,
  patch: {
    name?: string;
    latinName?: string;
    tagline?: string;
    description?: string;
    branchAddress?: string;
    workingHoursDisplay?: string;
    phoneDisplay?: string;
    whatsapp?: string;
    deliveryFee?: number;
    freeOver?: number;
    minOrder?: number;
    heroHeadline?: string;
    heroSubheadline?: string;
    heroImage?: string;
    themePreset?: string;
  }
): AppConfig {
  const nextFee =
    typeof patch.deliveryFee === 'number' && Number.isFinite(patch.deliveryFee) && patch.deliveryFee >= 0
      ? Math.round(patch.deliveryFee)
      : config.delivery.fee;
  const nextFreeOver =
    typeof patch.freeOver === 'number' && Number.isFinite(patch.freeOver) && patch.freeOver >= 0
      ? Math.round(patch.freeOver)
      : config.delivery.freeOver;
  const nextMinOrder =
    typeof patch.minOrder === 'number' && Number.isFinite(patch.minOrder) && patch.minOrder >= 0
      ? Math.round(patch.minOrder)
      : config.delivery.minOrder;

  const validPreset =
    patch.themePreset && config.theme?.presets?.[patch.themePreset]
      ? patch.themePreset
      : config.theme.preset;

  return {
    ...config,
    business: {
      ...config.business,
      name: patch.name !== undefined ? patch.name : config.business.name,
      latinName: patch.latinName !== undefined ? patch.latinName : config.business.latinName,
      tagline: patch.tagline !== undefined ? patch.tagline : config.business.tagline,
      description: patch.description !== undefined ? patch.description : config.business.description,
      branchAddress:
        patch.branchAddress !== undefined ? patch.branchAddress : config.business.branchAddress,
      phoneDisplay:
        patch.phoneDisplay !== undefined ? patch.phoneDisplay : config.business.phoneDisplay,
      whatsapp:
        patch.whatsapp !== undefined ? patch.whatsapp.replace(/[^\d]/g, '') : config.business.whatsapp,
      workingHours: {
        ...config.business.workingHours,
        display:
          patch.workingHoursDisplay !== undefined
            ? patch.workingHoursDisplay
            : config.business.workingHours.display,
      },
    },
    hero: {
      ...config.hero,
      headline: patch.heroHeadline !== undefined ? patch.heroHeadline : config.hero.headline,
      subheadline:
        patch.heroSubheadline !== undefined ? patch.heroSubheadline : config.hero.subheadline,
      image: patch.heroImage !== undefined ? patch.heroImage : config.hero.image,
    },
    theme: {
      ...config.theme,
      preset: validPreset,
    },
    delivery: {
      ...config.delivery,
      fee: nextFee,
      freeOver: nextFreeOver,
      minOrder: nextMinOrder,
    },
  };
}

export interface MerchantStats {
  totalItems: number;
  availableItems: number;
  soldOutItems: number;
  totalCategories: number;
  featuredItems: number;
  itemsWithImage: number;
  itemsMissingImage: number;
}

export function computeMerchantStats(config: AppConfig): MerchantStats {
  const items = Array.isArray(config.menu?.items) ? config.menu.items : [];
  const categories = Array.isArray(config.menu?.categories) ? config.menu.categories : [];
  const soldOutItems = items.filter((i) => Boolean(i.soldOut)).length;
  const featuredItems = items.filter((i) => Boolean(i.featured)).length;
  const itemsWithImage = items.filter((i) => Boolean(String(i.image || '').trim())).length;

  return {
    totalItems: items.length,
    availableItems: items.length - soldOutItems,
    soldOutItems,
    totalCategories: categories.length,
    featuredItems,
    itemsWithImage,
    itemsMissingImage: items.length - itemsWithImage,
  };
}

export interface ConfigValidationResult {
  valid: boolean;
  errors: string[];
  config: AppConfig | null;
}

/**
 * Browser-safe validation for imported config.json files with clear Arabic messages.
 */
export function validateMerchantConfig(raw: unknown): ConfigValidationResult {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      valid: false,
      errors: ['الملف لازم يكون ملف JSON صحيح يحتوي على بيانات النشاط.'],
      config: null,
    };
  }

  const obj = raw as Record<string, unknown>;
  for (const key of ['business', 'theme', 'hero', 'menu', 'delivery', 'whatsapp', 'ui']) {
    if (!obj[key] || typeof obj[key] !== 'object' || Array.isArray(obj[key])) {
      errors.push(`القسم الأساسي "${key}" غير موجود أو بصيغة غير صحيحة.`);
    }
  }

  const business = obj.business as Record<string, unknown> | undefined;
  if (business) {
    if (!String(business.name || '').trim()) {
      errors.push('اسم النشاط (business.name) مطلوب.');
    }
    const phone = String(business.whatsapp || '').replace(/[\s\-+]/g, '');
    if (!phone) {
      errors.push('رقم الواتساب (business.whatsapp) مطلوب.');
    } else if (!/^(?:20|0020|0)?1[0125]\d{8}$/.test(phone)) {
      errors.push('رقم الواتساب لازم يكون رقم مصري صحيح بصيغة 201xxxxxxxxx.');
    }
  }

  const theme = obj.theme as Record<string, unknown> | undefined;
  if (theme) {
    const presets = theme.presets as Record<string, unknown> | undefined;
    const presetKey = String(theme.preset || '').trim();
    if (!presetKey || !presets || typeof presets !== 'object' || !presets[presetKey]) {
      errors.push('الستايل الافتراضي (theme.preset) مش موجود جوه theme.presets.');
    }
  }

  const hero = obj.hero as Record<string, unknown> | undefined;
  if (hero && !String(hero.headline || '').trim()) {
    errors.push('عنوان الواجهة الرئيسية (hero.headline) مطلوب.');
  }

  const menu = obj.menu as Record<string, unknown> | undefined;
  if (menu) {
    const categories = Array.isArray(menu.categories) ? menu.categories : [];
    const items = Array.isArray(menu.items) ? menu.items : [];
    if (categories.length === 0) {
      errors.push('المنيو لازم يحتوي على قسم واحد على الأقل (menu.categories).');
    }
    if (items.length === 0) {
      errors.push('المنيو لازم يحتوي على صنف واحد على الأقل (menu.items).');
    }
    const badPrice = items.find(
      (item) =>
        !item ||
        typeof item !== 'object' ||
        typeof (item as Record<string, unknown>).price !== 'number' ||
        !Number.isFinite((item as Record<string, unknown>).price) ||
        Number((item as Record<string, unknown>).price) < 0
    );
    if (badPrice) {
      errors.push('فيه صنف سعره مش رقم صحيح — تأكد إن كل الأسعار أرقام موجبة.');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, config: null };
  }

  return { valid: true, errors: [], config: obj as unknown as AppConfig };
}

export function serializeConfigForDownload(config: AppConfig): string {
  return `${JSON.stringify(config, null, 2)}\n`;
}

export function getMerchantStorageKey(sampleKey: string): string {
  return `template_merchant_override_${sampleKey || 'waqid'}`;
}

export function saveMerchantOverride(sampleKey: string, config: AppConfig): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(getMerchantStorageKey(sampleKey), JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export function loadMerchantOverride(sampleKey: string): AppConfig | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(getMerchantStorageKey(sampleKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppConfig;
    if (!parsed || !parsed.business || !parsed.menu || !Array.isArray(parsed.menu.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearMerchantOverride(sampleKey: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(getMerchantStorageKey(sampleKey));
  } catch {
    // Ignore storage cleanup errors
  }
}
