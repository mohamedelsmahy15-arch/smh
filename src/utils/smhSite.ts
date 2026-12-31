import { SMH_AGENCY_META, isValidSampleKey, type SampleKey } from '../config/smhCatalog';
import type { HeroDemoCategoryKey, VenueMode } from '../data/smhDemoMenuData';
import { parseSpecialtyList, parseVenueMode } from './smhComboBuilder';

export type SmhLang = 'ar' | 'en';
export type SmhPackageId = 'launch' | 'smart' | 'business';

export interface SmhRouteState {
  view: 'landing' | 'preview';
  sample: SampleKey;
  specialties: HeroDemoCategoryKey[];
  venue: VenueMode;
  theme: string | null;
  tier: SmhPackageId | null;
  startChallenge: boolean;
  brand: string | null;
  openHub: boolean;
  hubRole: 'agency' | 'merchant';
  hubTab: 'showcase' | 'overview' | 'menu' | 'qr';
  pageMode: 'full' | 'campaign';
  appTab: 'menu' | 'offers';
  appearance: 'dark' | 'light';
}

export interface SmhInquiryForm {
  name: string;
  businessName: string;
  businessType: string;
  phone: string;
  packageId: SmhPackageId | 'unsure';
  note: string;
}

export interface SmhFormErrors {
  name?: string;
  businessName?: string;
  phone?: string;
}

export function isValidPackageId(value: string | null | undefined): value is SmhPackageId {
  return value === 'launch' || value === 'smart' || value === 'business';
}

export function parseRouteState(pathname: string, search: string, hash = ''): SmhRouteState {
  const params = new URLSearchParams(search || '');
  const demoParam = params.get('demo');
  const specialties = parseSpecialtyList(params.get('specialties'));
  const venue = parseVenueMode(params.get('venue'));
  const themeParam = params.get('theme');
  const tierParam = params.get('tier');
  const hubParam = params.get('hub');
  const rawBrand = (params.get('brand') || '').trim().slice(0, 48);
  const brand = rawBrand.length > 0 ? rawBrand : null;
  const startChallenge = params.get('challenge') === '1';
  const isMerchantHub = hubParam === 'merchant';
  const isAgencyHub = hubParam === 'smh' || hash === '#smh';
  const modeParam = params.get('mode');
  const pageMode: 'full' | 'campaign' = modeParam === 'campaign' ? 'campaign' : 'full';
  const appTabParam = params.get('tab');
  const appTab: 'menu' | 'offers' = appTabParam === 'offers' ? 'offers' : 'menu';
  const appearanceParam = params.get('appearance');
  const appearance: 'dark' | 'light' = appearanceParam === 'light' ? 'light' : 'dark';

  const normalizedPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const isPreview =
    normalizedPath === '/preview' ||
    Boolean(demoParam) ||
    specialties.length > 0 ||
    Boolean(tierParam) ||
    startChallenge ||
    isMerchantHub ||
    isAgencyHub ||
    modeParam === 'campaign';

  return {
    view: isPreview ? 'preview' : 'landing',
    sample: isValidSampleKey(demoParam) ? demoParam : 'waqid',
    specialties,
    venue,
    theme: themeParam && themeParam.trim() ? themeParam.trim() : null,
    tier: isValidPackageId(tierParam) ? tierParam : null,
    startChallenge,
    brand,
    openHub: !startChallenge && (isMerchantHub || isAgencyHub),
    hubRole: isMerchantHub ? 'merchant' : 'agency',
    hubTab: isMerchantHub ? 'overview' : 'showcase',
    pageMode,
    appTab,
    appearance,
  };
}

export function buildPreviewUrl(options: {
  sample: SampleKey;
  specialties?: HeroDemoCategoryKey[];
  venue?: VenueMode;
  tier?: SmhPackageId;
  challenge?: boolean;
  brand?: string;
  hub?: 'smh' | 'merchant';
  theme?: string;
  mode?: 'full' | 'campaign';
  appTab?: 'menu' | 'offers';
  appearance?: 'dark' | 'light';
}): string {
  const params = new URLSearchParams();
  params.set('demo', options.sample);
  if (options.specialties && options.specialties.length > 0) {
    params.set('specialties', options.specialties.join(','));
  }
  if (options.venue) params.set('venue', options.venue);
  if (options.tier) params.set('tier', options.tier);
  if (options.theme) params.set('theme', options.theme);
  if (options.appearance === 'light') params.set('appearance', 'light');
  if (options.mode === 'campaign') {
    params.set('mode', 'campaign');
    if (options.appTab === 'offers') params.set('tab', 'offers');
  }
  if (options.challenge) params.set('challenge', '1');
  const cleanBrand = (options.brand || '').trim().slice(0, 48);
  if (cleanBrand) params.set('brand', cleanBrand);
  if (options.hub) params.set('hub', options.hub);
  return `/preview?${params.toString()}`;
}

export function formatWhatsAppIntlPhone(raw: string = SMH_AGENCY_META.whatsapp): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length >= 12) return digits;
  if (digits.startsWith('0') && digits.length >= 11) return `2${digits}`;
  return digits;
}

export function buildSmhWhatsAppUrl(message: string): string {
  const intl = formatWhatsAppIntlPhone(SMH_AGENCY_META.whatsapp);
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function validateSmhInquiryForm(
  form: SmhInquiryForm,
  lang: SmhLang = 'ar'
): SmhFormErrors {
  const errors: SmhFormErrors = {};
  const trimmedName = form.name.trim();
  const trimmedBiz = form.businessName.trim();
  const digitsPhone = form.phone.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.name =
      lang === 'ar'
        ? 'من فضلك اكتب اسمك (حرفين على الأقل).'
        : 'Please enter your name (at least 2 characters).';
  }

  if (trimmedBiz.length < 2) {
    errors.businessName =
      lang === 'ar'
        ? 'اكتب اسم المطعم أو النشاط التجاري.'
        : 'Please enter your restaurant or business name.';
  }

  if (form.phone.trim().length > 0 && (digitsPhone.length < 10 || digitsPhone.length > 15)) {
    errors.phone =
      lang === 'ar'
        ? 'تأكد من كتابة رقم هاتف أو واتساب صحيح.'
        : 'Please enter a valid phone or WhatsApp number.';
  }

  return errors;
}

export function buildInquiryMessage(form: SmhInquiryForm, lang: SmhLang = 'ar'): string {
  const packageLabelMap: Record<SmhInquiryForm['packageId'], { ar: string; en: string }> = {
    launch: {
      ar: 'SMH Launch (2,000 – 2,500 ج.م)',
      en: 'SMH Launch (2,000 – 2,500 EGP)',
    },
    smart: {
      ar: 'SMH Smart Ordering (3,800 – 4,900 ج.م)',
      en: 'SMH Smart Ordering (3,800 – 4,900 EGP)',
    },
    business: {
      ar: 'SMH Business (عرض سعر بعد تحديد النطاق)',
      en: 'SMH Business (Quote after scoping)',
    },
    unsure: {
      ar: 'لسه بحدد الباقة الأنسب لنشاطي',
      en: 'Not sure yet — need a quick recommendation',
    },
  };

  const pkgLabel = packageLabelMap[form.packageId]?.[lang] || packageLabelMap.unsure[lang];

  if (lang === 'en') {
    const lines = [
      'Hello SMH Digital Solutions,',
      `My name is ${form.name.trim()}.`,
      `Business: ${form.businessName.trim()}${form.businessType ? ` (${form.businessType.trim()})` : ''}`,
      `Package of interest: ${pkgLabel}`,
    ];
    if (form.phone.trim()) lines.push(`Phone/WhatsApp: ${form.phone.trim()}`);
    if (form.note.trim()) lines.push(`Notes: ${form.note.trim()}`);
    return lines.join('\n');
  }

  const lines = [
    'أهلاً SMH Digital Solutions،',
    `الاسم: ${form.name.trim()}`,
    `النشاط: ${form.businessName.trim()}${form.businessType ? ` (${form.businessType.trim()})` : ''}`,
    `الباقة المطلوبة: ${pkgLabel}`,
  ];
  if (form.phone.trim()) lines.push(`رقم التواصل: ${form.phone.trim()}`);
  if (form.note.trim()) lines.push(`تفاصيل إضافية: ${form.note.trim()}`);
  return lines.join('\n');
}

export function buildPackageWhatsAppMessage(packageId: SmhPackageId, lang: SmhLang = 'ar'): string {
  if (lang === 'en') {
    if (packageId === 'launch') {
      return 'Hello SMH, I would like to ask about SMH Launch (2,000 – 2,500 EGP) for my business.';
    }
    if (packageId === 'smart') {
      return 'Hello SMH, I tried the live demo and would like to ask about SMH Smart Ordering (3,800 – 4,900 EGP).';
    }
    return 'Hello SMH, I would like to request a scoping chat for SMH Business.';
  }

  if (packageId === 'launch') {
    return 'أهلاً SMH، حابب أستفسر عن باقة SMH Launch (2,000 – 2,500 ج.م) لنشاطي.';
  }
  if (packageId === 'smart') {
    return 'أهلاً SMH، شفت النموذج التفاعلي وحابب أستفسر عن باقة SMH Smart Ordering (3,800 – 4,900 ج.م).';
  }
  return 'أهلاً SMH، حابب نحدد جلسة سريعة لفهم احتياج مشروعي وباقة SMH Business.';
}

export function getPackageTierBadge(tier: SmhPackageId): {
  title: string;
  price: string;
  scopeHint: string;
} {
  if (tier === 'launch') {
    return {
      title: 'نموذج باقة SMH Launch',
      price: '2,000 – 2,500 ج.م',
      scopeHint: 'معاينة عرض الهوية والمنيو/الخدمات + تواصل واتساب سريع',
    };
  }
  if (tier === 'smart') {
    return {
      title: 'نموذج باقة SMH Smart Ordering',
      price: '3,800 – 4,900 ج.م',
      scopeHint: 'منيو تفاعلي كامل + سلة + مناطق + أكواد خصم + طلب واتساب + QR',
    };
  }
  return {
    title: 'نموذج باقة SMH Business',
    price: 'عرض سعر بعد تحديد النطاق',
    scopeHint: 'بنية مخصصة للأنشطة الأوسع والتدفقات المتعددة + MediaShrink Studio مجاناً',
  };
}
