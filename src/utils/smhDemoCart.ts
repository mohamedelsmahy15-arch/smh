import {
  DEMO_FREE_DELIVERY_THRESHOLD,
  type DemoMenuItem,
  type VenueMode,
} from '../data/smhDemoMenuData';
import type { SmhLang } from './smhSite';

export type DemoOrderType = 'delivery' | 'pickup';

export interface DemoCartEntry {
  item: DemoMenuItem;
  quantity: number;
}

export interface DemoFreeDeliveryProgress {
  threshold: number;
  remaining: number;
  progressPct: number;
  unlocked: boolean;
}

export function getDemoFreeDeliveryProgress(
  total: number,
  threshold: number = DEMO_FREE_DELIVERY_THRESHOLD
): DemoFreeDeliveryProgress {
  const safeTotal = Math.max(0, total);
  const safeThreshold = Math.max(1, threshold);
  const remaining = Math.max(0, Math.round(safeThreshold - safeTotal));
  const progressPct = Math.min(100, Math.round((safeTotal / safeThreshold) * 100));
  return {
    threshold: safeThreshold,
    remaining,
    progressPct,
    unlocked: safeTotal >= safeThreshold,
  };
}

export function addItemToDemoCart(cart: DemoCartEntry[], item: DemoMenuItem): DemoCartEntry[] {
  const existing = cart.find((entry) => entry.item.id === item.id);
  if (existing) {
    return cart.map((entry) =>
      entry.item.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }
  return [...cart, { item, quantity: 1 }];
}

export function updateDemoCartQuantity(
  cart: DemoCartEntry[],
  itemId: string,
  delta: number
): DemoCartEntry[] {
  return cart
    .map((entry) =>
      entry.item.id === itemId ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export function removeDemoCartItem(cart: DemoCartEntry[], itemId: string): DemoCartEntry[] {
  return cart.filter((entry) => entry.item.id !== itemId);
}

export function clearDemoCart(): DemoCartEntry[] {
  return [];
}

export function getDemoCartCount(cart: DemoCartEntry[]): number {
  return cart.reduce((sum, entry) => sum + entry.quantity, 0);
}

export function getDemoCartTotal(cart: DemoCartEntry[]): number {
  return cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
}

export function formatDemoPrice(amount: number, lang: SmhLang): string {
  const formatted = Math.max(0, Math.round(amount)).toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export const DEMO_BRANCHES: Array<{
  id: string;
  label: Record<SmhLang, string>;
  etaMin: number;
  pickupMin: number;
  deliveryFee: number;
}> = [
  { id: 'smouha', label: { ar: 'سموحة', en: 'Smouha' }, etaMin: 40, pickupMin: 20, deliveryFee: 25 },
  { id: 'kafr-abdou', label: { ar: 'كفر عبده', en: 'Kafr Abdou' }, etaMin: 35, pickupMin: 20, deliveryFee: 25 },
  { id: 'raml', label: { ar: 'محطة الرمل', en: 'Raml Station' }, etaMin: 30, pickupMin: 15, deliveryFee: 20 },
  { id: 'louran', label: { ar: 'لوران', en: 'Louran' }, etaMin: 45, pickupMin: 20, deliveryFee: 30 },
  { id: 'miami', label: { ar: 'ميامي', en: 'Miami' }, etaMin: 50, pickupMin: 25, deliveryFee: 35 },
];

export function getDemoDeliveryFeeRange(): { min: number; max: number } {
  const fees = DEMO_BRANCHES.map((b) => b.deliveryFee);
  return {
    min: Math.min(...fees),
    max: Math.max(...fees),
  };
}

export interface HonestCountdown {
  hours: number;
  minutes: number;
  label: string;
  isLastHour: boolean;
}

/**
 * Computes an honest countdown to the end of the current local day (23:59:59).
 * Never resets a fake 10-minute timer.
 */
export function getHonestEndOfDayCountdown(
  now: Date = new Date(),
  lang: SmhLang = 'ar'
): HonestCountdown {
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const diffMs = Math.max(60_000, endOfDay.getTime() - now.getTime());
  const totalMins = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMins / 60);
  const minutes = totalMins % 60;
  const isLastHour = hours === 0;

  const label =
    lang === 'ar'
      ? isLastHour
        ? `فاضل ${minutes} دقيقة لنهاية اليوم`
        : minutes > 0
        ? `فاضل ${hours} ساعة و${minutes} دقيقة لنهاية اليوم`
        : `فاضل ${hours} ساعة لنهاية اليوم`
      : isLastHour
      ? `${minutes} min left today`
      : `${hours}h ${minutes}m left today`;

  return { hours, minutes, label, isLastHour };
}

export interface CampaignDemoOffer {
  id: string;
  shortLabel: Record<SmhLang, string>;
  headline: Record<SmhLang, string>;
  bundleItem: DemoMenuItem;
  originalPrice: number;
  offerPrice: number;
  savings: number;
  contents: Array<{
    label: Record<SmhLang, string>;
    qtyLabel: Record<SmhLang, string>;
    image: string;
  }>;
  upsells: DemoMenuItem[];
  sourceCode: string;
}

function makeOfferFromParts(options: {
  id: string;
  shortLabel: Record<SmhLang, string>;
  sourceCode: string;
  primary: DemoMenuItem;
  secondMain?: DemoMenuItem;
  extraMain?: DemoMenuItem;
  side?: DemoMenuItem;
  discountRate: number;
  allItems: DemoMenuItem[];
  lang: SmhLang;
  forceQty2?: boolean;
}): CampaignDemoOffer {
  const { id, shortLabel, sourceCode, primary, secondMain, extraMain, side, discountRate, allItems, lang, forceQty2 } = options;
  const usedIds = new Set([primary.id]);
  const contents: CampaignDemoOffer['contents'] = [
    {
      label: primary.name,
      qtyLabel: forceQty2 ? { ar: '× 2', en: '× 2' } : { ar: 'قطعة كاملة', en: '1 full' },
      image: primary.image,
    },
  ];
  let originalPrice = forceQty2 ? primary.price * 2 : primary.price;

  if (secondMain && secondMain.id !== primary.id) {
    usedIds.add(secondMain.id);
    originalPrice += secondMain.price;
    contents.push({
      label: secondMain.name,
      qtyLabel: { ar: 'قطعة كاملة', en: '1 full' },
      image: secondMain.image,
    });
  }
  if (extraMain && !usedIds.has(extraMain.id)) {
    usedIds.add(extraMain.id);
    originalPrice += extraMain.price;
    contents.push({
      label: extraMain.name,
      qtyLabel: { ar: 'قطعة كاملة', en: '1 full' },
      image: extraMain.image,
    });
  }
  if (side && !usedIds.has(side.id)) {
    usedIds.add(side.id);
    originalPrice += side.price;
    contents.push({
      label: side.name,
      qtyLabel: { ar: 'جانبي', en: 'Side' },
      image: side.image,
    });
  }

  const rawOffer = Math.round((originalPrice * (1 - discountRate)) / 5) * 5;
  const offerPrice = Math.max(10, Math.min(originalPrice - 10, rawOffer));
  const savings = originalPrice - offerPrice;

  const sideCandidates = allItems.filter((i) => i.subTab === 'sides' && !usedIds.has(i.id));
  const upsells =
    sideCandidates.length >= 2
      ? sideCandidates.slice(0, 3)
      : allItems.filter((i) => !usedIds.has(i.id)).slice(0, 3);

  const bundleTitleAr =
    forceQty2
      ? `${primary.name.ar} × 2${side ? ` + ${side.name.ar}` : ''}`
      : extraMain && !usedIds.has('__none') && contents.length >= 3 && (!secondMain || extraMain.id !== secondMain.id)
      ? `${primary.name.ar} + ${secondMain?.name.ar || ''} + ${extraMain.name.ar}`
      : `${primary.name.ar}${secondMain && secondMain.id !== primary.id ? ` + ${secondMain.name.ar}` : ''}${side && (!secondMain || secondMain.id === primary.id) ? ` + ${side.name.ar}` : ''}`;

  const bundleTitleEn =
    forceQty2
      ? `${primary.name.en} × 2${side ? ` + ${side.name.en}` : ''}`
      : `${primary.name.en}${secondMain && secondMain.id !== primary.id ? ` + ${secondMain.name.en}` : ''}`;

  const bundleItem: DemoMenuItem = {
    id,
    category: primary.category,
    subTab: 'main',
    name: {
      ar: `${shortLabel.ar} — ${primary.name.ar}`,
      en: `${shortLabel.en} — ${primary.name.en}`,
    },
    desc: {
      ar: `وجبة عرض كاملة شاملة التجهيز (${lang === 'ar' ? `توفير ${savings} ج.م` : `save ${savings} EGP`})`,
      en: `Complete promo bundle (save ${savings} EGP)`,
    },
    price: offerPrice,
    image: primary.image,
    tag: { ar: 'عرض حملة', en: 'Ad Offer' },
  };

  return {
    id,
    shortLabel,
    headline: {
      ar: `${bundleTitleAr} بـ ${offerPrice} ج.م بدل ${originalPrice}`,
      en: `${bundleTitleEn} for ${offerPrice} EGP instead of ${originalPrice}`,
    },
    bundleItem,
    originalPrice,
    offerPrice,
    savings,
    contents,
    upsells: upsells.slice(0, 3),
    sourceCode,
  };
}

/**
 * Generates 2-3 swappable illustrative ad-campaign bundles strictly from real demo items.
 */
export function buildCampaignDemoOffersList(
  categoryItems: DemoMenuItem[],
  specialtyKey: string,
  lang: SmhLang
): CampaignDemoOffer[] {
  const mains = categoryItems.filter((i) => i.subTab === 'main');
  const sides = categoryItems.filter((i) => i.subTab === 'sides');
  const primary = mains[0] || categoryItems[0];
  if (!primary) return [];

  const secondMain = mains[1];
  const thirdMain = mains[2];
  const side0 = sides[0];
  const side1 = sides[1] || sides[0];

  const offers: CampaignDemoOffer[] = [];

  // Offer 1: Duo / Signature bundle (matches legacy primary offer)
  offers.push(
    makeOfferFromParts({
      id: `campaign-bundle-${specialtyKey}`,
      shortLabel: { ar: 'عرض الثنائي', en: 'Duo Deal' },
      sourceCode: `ad-${specialtyKey}-duo`,
      primary,
      secondMain: secondMain || primary,
      side: side0,
      discountRate: 0.12,
      allItems: categoryItems,
      lang,
      forceQty2: !secondMain,
    })
  );

  // Offer 2: Solo combo (fast lower-ticket ad hook)
  if (side0 || side1) {
    offers.push(
      makeOfferFromParts({
        id: `campaign-bundle-${specialtyKey}-solo`,
        shortLabel: { ar: 'كومبو فردي', en: 'Solo Combo' },
        sourceCode: `ad-${specialtyKey}-solo`,
        primary: secondMain || primary,
        side: side1 || side0,
        discountRate: 0.1,
        allItems: categoryItems,
        lang,
      })
    );
  }

  // Offer 3: Family / Gatherings feast when enough mains exist
  if (thirdMain && secondMain) {
    offers.push(
      makeOfferFromParts({
        id: `campaign-bundle-${specialtyKey}-family`,
        shortLabel: { ar: 'عرض السهرة', en: 'Feast Box' },
        sourceCode: `ad-${specialtyKey}-feast`,
        primary,
        secondMain,
        extraMain: thirdMain,
        side: side0,
        discountRate: 0.15,
        allItems: categoryItems,
        lang,
      })
    );
  } else if (mains.length >= 2) {
    offers.push(
      makeOfferFromParts({
        id: `campaign-bundle-${specialtyKey}-double`,
        shortLabel: { ar: 'بوكس التوفير', en: 'Value Box' },
        sourceCode: `ad-${specialtyKey}-value`,
        primary: mains[0],
        side: side0,
        discountRate: 0.14,
        allItems: categoryItems,
        lang,
        forceQty2: true,
      })
    );
  }

  return offers;
}

/**
 * Builds an illustrative single-offer campaign bundle directly from real demo menu items
 * so the campaign page never invents disconnected prices or fake dishes.
 */
export function buildCampaignDemoOffer(
  categoryItems: DemoMenuItem[],
  specialtyKey: string,
  lang: SmhLang
): CampaignDemoOffer | null {
  return buildCampaignDemoOffersList(categoryItems, specialtyKey, lang)[0] || null;
}

export function buildDemoWhatsAppOrderPreview(options: {
  brandName: string;
  cart: DemoCartEntry[];
  lang: SmhLang;
  customerName?: string;
  orderType?: DemoOrderType;
  branchName?: string;
  addressOrNote?: string;
  freeDeliveryThreshold?: number;
  sourceCode?: string;
  isPreOrder?: boolean;
}): string {
  const {
    brandName,
    cart,
    lang,
    customerName,
    orderType,
    branchName,
    addressOrNote,
    freeDeliveryThreshold,
    sourceCode,
    isPreOrder,
  } = options;
  const cleanBrand = brandName.trim() || (lang === 'ar' ? 'اسم مطعمك' : 'Your Restaurant');
  const cleanCustomer = (customerName || '').trim();
  const cleanBranch = (branchName || '').trim();
  const cleanNote = (addressOrNote || '').trim();
  const cleanSource = (sourceCode || '').trim();
  const total = getDemoCartTotal(cart);
  const count = getDemoCartCount(cart);
  const deliveryPerk =
    freeDeliveryThreshold && orderType !== 'pickup'
      ? getDemoFreeDeliveryProgress(total, freeDeliveryThreshold)
      : null;

  if (cart.length === 0) {
    return lang === 'ar'
      ? `أضف صنفاً واحداً على الأقل من منيو «${cleanBrand}» عشان تشوف شكل رسالة الطلب الجاهزة لواتساب.`
      : `Add at least one item from "${cleanBrand}" to preview the prepared WhatsApp order message.`;
  }

  if (lang === 'en') {
    const lines = cart.map((entry) => {
      const sub = entry.item.price * entry.quantity;
      return `• ${entry.quantity}× ${entry.item.name.en} (${formatDemoPrice(entry.item.price, 'en')}) = ${formatDemoPrice(sub, 'en')}`;
    });
    const detailLines: string[] = [];
    if (isPreOrder) detailLines.push('Status: Pre-order (branch currently closed)');
    if (cleanCustomer) detailLines.push(`Customer: ${cleanCustomer}`);
    if (orderType) {
      detailLines.push(`Method: ${orderType === 'pickup' ? 'Branch Pickup' : 'Delivery'}`);
    }
    if (cleanBranch) detailLines.push(`Branch: ${cleanBranch}`);
    if (cleanNote) detailLines.push(`Note / Area: ${cleanNote}`);
    if (deliveryPerk?.unlocked) {
      detailLines.push('Delivery: Free (demo threshold reached)');
    }
    const metaLines: string[] = [];
    if (cleanSource) metaLines.push(`Source tag: ${cleanSource}`);

    return [
      `Order Summary — ${cleanBrand}`,
      '--------------------',
      ...lines,
      '--------------------',
      ...detailLines,
      `Items: ${count}`,
      `Total: ${formatDemoPrice(total, 'en')}`,
      'Payment: Cash on delivery (demo preview)',
      ...metaLines,
      '',
      'Note: Demo preview generated by SMH — no real order was sent.',
    ].join('\n');
  }

  const lines = cart.map((entry) => {
    const sub = entry.item.price * entry.quantity;
    return `• ${entry.quantity}× ${entry.item.name.ar} (${formatDemoPrice(entry.item.price, 'ar')}) = ${formatDemoPrice(sub, 'ar')}`;
  });
  const detailLines: string[] = [];
  if (isPreOrder) detailLines.push('الحالة: طلب مسبق (المطعم مغلق حالياً — معاينة)');
  if (cleanCustomer) detailLines.push(`الاسم: ${cleanCustomer}`);
  if (orderType) {
    detailLines.push(`الاستلام: ${orderType === 'pickup' ? 'استلام من الفرع' : 'توصيل (دليفري)'}`);
  }
  if (cleanBranch) detailLines.push(`الفرع: ${cleanBranch}`);
  if (cleanNote) detailLines.push(`المنطقة / ملاحظة: ${cleanNote}`);
  if (deliveryPerk?.unlocked) {
    detailLines.push('التوصيل: مجاني (مثال للعرض فقط)');
  }
  const metaLines: string[] = [];
  if (cleanSource) metaLines.push(`كود المصدر: ${cleanSource}`);

  return [
    `طلب جديد من منيو: ${cleanBrand}`,
    '--------------------',
    ...lines,
    '--------------------',
    ...detailLines,
    `عدد الأصناف: ${count}`,
    `الإجمالي التقديري: ${formatDemoPrice(total, 'ar')}`,
    'الدفع: كاش عند الاستلام (مثال للعرض)',
    ...metaLines,
    '',
    'ملاحظة: هذه معاينة تجريبية من SMH فقط — لم يتم إرسال طلب حقيقي.',
  ].join('\n');
}

export function buildAgencyInquiryFromDemo(options: {
  brandName: string;
  venueMode: VenueMode;
  specialtyLabel: string;
  specialtyLabels?: string[];
  lang: SmhLang;
}): string {
  const { brandName, venueMode, specialtyLabel, specialtyLabels, lang } = options;
  const cleanBrand = brandName.trim() || (lang === 'ar' ? 'مكاني' : 'my venue');
  const joinedSpecs =
    specialtyLabels && specialtyLabels.length > 0
      ? specialtyLabels.join(' + ')
      : specialtyLabel;

  const modeLabelAr: Record<VenueMode, string> = {
    restaurant: 'مطعم',
    cafe: 'كافيه',
    both: 'مطعم وكافيه',
  };
  const modeLabelEn: Record<VenueMode, string> = {
    restaurant: 'Restaurant',
    cafe: 'Cafe',
    both: 'Restaurant & Cafe',
  };

  if (lang === 'en') {
    return `Hello SMH, I tried the live menu preview for "${cleanBrand}" (${modeLabelEn[venueMode]} · ${joinedSpecs}) and would like to build a similar menu for my business.`;
  }

  return `أهلاً SMH، جرّبت معاينة منيو «${cleanBrand}» (${modeLabelAr[venueMode]} · ${joinedSpecs}) وحابب نعمل منيو زي ده لمكاني.`;
}


