import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Globe,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Minus,
  MoreHorizontal,
  MoveHorizontal,
  Plus,
  Share2,
  ShoppingBag,
  Smartphone,
  Sparkles,
  ThumbsUp,
  Trash2,
  Trophy,
  Utensils,
} from 'lucide-react';
import {
  DEFAULT_HERO_SPECIALTY,
  DEMO_FREE_DELIVERY_THRESHOLD,
  DEMO_MENU_ITEMS,
  getDemoCategoryMeta,
  getDemoItemsForCategory,
  getSmartUpsellsForCart,
  type DemoMenuItem,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import { getDemoFreeDeliveryProgress } from '../../utils/smhDemoCart';
import { getLogoContainerStyle, type LogoPalette } from '../../utils/smhLogoTheme';
import type { SmhLang } from '../../utils/smhSite';
import beforeRealisticImg from '../../assets/images/smh_before_realistic_1798548454486.jpg';
import afterRealisticImg from '../../assets/images/smh_after_realistic_1798548468413.jpg';
import { SmhCard } from './SmhCard';
import { BeforeAfterSlider } from './BeforeAfterSlider';

type ProblemViewMode = 'journey' | 'compare';

interface SmhProblemFlowProps {
  lang: SmhLang;
  brandName?: string;
  logoUrl?: string | null;
  logoPalette?: LogoPalette | null;
  selectedCategories?: HeroDemoCategoryKey[];
  venueMode?: VenueMode;
  onOpenChallenge: () => void;
  onOpenGallery: () => void;
}

interface DemoDish {
  id: string;
  name: Record<SmhLang, string>;
  note: Record<SmhLang, string>;
  price: number;
  image: string;
  isAddon?: boolean;
}

function toTabletDish(item: DemoMenuItem): DemoDish {
  return {
    id: item.id,
    name: item.name,
    note: item.desc,
    price: item.price,
    image: item.image,
    isAddon: item.isAddon,
  };
}

interface JourneyStepMeta {
  num: string;
  shortLabel: string;
  headline: string;
  body: string;
  ownerBenefit: string;
  icon: typeof Megaphone;
}

const STEPS_META: Record<SmhLang, JourneyStepMeta[]> = {
  ar: [
    {
      num: '01',
      shortLabel: 'إعلان فيسبوك',
      headline: 'بوست فيسبوك يودّي للمنيو فوراً',
      body: 'العميل يشوف الأكل في الفيد، يضغط «اطلب الآن» جوه البوست — يلاقي المنيو والأسعار قدامه على طول.',
      ownerBenefit: 'بدل ما زبون إعلانك يدخل الخاص ويمشي… يطلب قدامك فوراً.',
      icon: Megaphone,
    },
    {
      num: '02',
      shortLabel: 'المنيو',
      headline: 'جرّب تضيف صنف بنفسك',
      body: 'اضغط «أضف» على أي صنف وشوف إزاي السلة والعدد بيتحدّثوا فوراً قدامك.',
      ownerBenefit: 'صفر أسئلة مكررة عن «بكام؟» — العميل يقرّر بنفسه من غير ما يستنى رد.',
      icon: Smartphone,
    },
    {
      num: '03',
      shortLabel: 'السلة',
      headline: 'عدّل الكمية… الإجمالي جاهز',
      body: 'العميل يراجع طلبه بوضوح قبل الإرسال من غير ما يسأل «كده الحساب كام؟».',
      ownerBenefit: 'الإضافات والتوصيل المجاني يرفعوا قيمة الطلب بدل ما يتنسوا.',
      icon: ShoppingBag,
    },
    {
      num: '04',
      shortLabel: 'واتساب',
      headline: 'رسالة مرتّبة جاهزة للإرسال',
      body: 'دي بالضبط الرسالة اللي اتكوّنت من اختيارك فوق — تقدر تنسخها أو تجرّبها باسم مكانك.',
      ownerBenefit: 'رسالة جاهزة ومكتوبة — توفّر وقت الكاشير وتقلل غلطات التجهيز.',
      icon: MessageSquareText,
    },
  ],
  en: [
    {
      num: '01',
      shortLabel: 'Facebook Ad',
      headline: 'Facebook post straight to menu',
      body: 'Guests spot the food in their feed, tap “Order Now”, and land straight on your menu and prices.',
      ownerBenefit: 'Every ad click gets a direct ordering path instead of leaking into DMs.',
      icon: Megaphone,
    },
    {
      num: '02',
      shortLabel: 'Menu',
      headline: 'Try adding an item live',
      body: 'Tap “Add” on any dish and watch the live cart counter update immediately.',
      ownerBenefit: 'Your digital storefront shows menus & prices 24/7 — zero repeat “how much?” DMs.',
      icon: Smartphone,
    },
    {
      num: '03',
      shortLabel: 'Cart',
      headline: 'Adjust quantities with live total',
      body: 'Customers double-check every item and total before messaging you.',
      ownerBenefit: 'Smart add-ons and free-delivery goals lift order value and reduce mistakes.',
      icon: ShoppingBag,
    },
    {
      num: '04',
      shortLabel: 'WhatsApp',
      headline: 'Clean order summary ready to send',
      body: 'Generated live from the items you just picked above — zero manual typing.',
      ownerBenefit: 'Frees your team to confirm ready orders fast instead of typing everything manually.',
      icon: MessageSquareText,
    },
  ],
};

const COMPARE_PAIRS: Record<SmhLang, Array<{ before: string; after: string }>> = {
  ar: [
    {
      before: 'تدفع إعلان… والعميل يهرب بسبب منيو مش واضح',
      after: 'من الإعلان للطلب في ثواني — فلوس إعلانك تجيب أوردر فعلي',
    },
    {
      before: 'ساعات ضايعة يومياً في «بكام؟ والتوصيل كام؟»',
      after: 'السعر والتوصيل واضحين فوراً… صفر انتظار وصفر تكرار',
    },
    {
      before: 'أخطاء كتابة وإضافات منسية تعطّل مطبخك',
      after: 'رسالة واتساب جاهزة ومرتّبة + إضافات تزوّد قيمة الطلب',
    },
  ],
  en: [
    {
      before: 'Paying for ads while guests drop off at blurry menus',
      after: 'Ad click straight to ready menu — stop leaking ad spend',
    },
    {
      before: 'Hours lost answering “how much?” and delivery fees',
      after: 'Prices & delivery shown upfront — zero waiting or repeat DMs',
    },
    {
      before: 'Manual typing mistakes and missed add-ons slow you down',
      after: 'Clean WhatsApp order summary + add-ons that lift order value',
    },
  ],
};

const VALUE_BRIDGE: Record<
  SmhLang,
  {
    bridgeHeadline: string;
    ownerTitle: string;
    ownerPoints: string[];
    customerTitle: string;
    customerPoints: string[];
  }
> = {
  ar: {
    bridgeHeadline: 'منيوّك شغّال طول اليوم… وفريقك يرد بس على الطلب الجاهز.',
    ownerTitle: 'العائد عليك كصاحب مطعم',
    ownerPoints: [
      'يحمي ميزانية إعلاناتك بتحويل النقرة لطلب واضح بدل الضياع في الخاص.',
      'يوفّر وقت فريقك على فيسبوك لتأكيد الطلبات الجاهزة في ساعات عملك.',
      'يرفع قيمة الطلب تلقائياً باقتراح الإضافات وشرط التوصيل المجاني.',
    ],
    customerTitle: 'العائد على عميلك',
    customerPoints: [
      'يشوف الأكل والأسعار بوضوح من أول لحظة بدون زووم أو إحباط.',
      'يراجع طلبه والإجمالي ورسوم التوصيل قبل ما يبعت أي رسالة.',
      'يبعت طلبه مرتّب وجاهز بضغطة واحدة من غير انتظار رد.',
    ],
  },
  en: {
    bridgeHeadline: 'Your digital storefront showcases your menu & prices 24/7 — freeing your team to confirm ready orders.',
    ownerTitle: 'Value for the restaurant owner',
    ownerPoints: [
      'Protects ad spend by giving every click a direct ordering path.',
      'Frees your social team to confirm ready orders during business hours.',
      'Lifts average order value with smart add-ons and free-delivery nudges.',
    ],
    customerTitle: 'Value for the customer',
    customerPoints: [
      'Clear dishes and upfront prices with zero squinting or zooming.',
      'Full visibility of items, total, and delivery before messaging.',
      'Sends a structured order in one tap without waiting for replies.',
    ],
  },
};

export function SmhProblemFlow({
  lang,
  brandName = '',
  logoUrl = null,
  logoPalette = null,
  selectedCategories = [DEFAULT_HERO_SPECIALTY],
  venueMode = 'restaurant',
  onOpenChallenge,
  onOpenGallery,
}: SmhProblemFlowProps) {
  const [viewMode, setViewMode] = useState<ProblemViewMode>('journey');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [lastAddedToast, setLastAddedToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [openedFromFb, setOpenedFromFb] = useState(false);

  const isAr = lang === 'ar';
  const safeCats =
    selectedCategories.length > 0 ? selectedCategories : [DEFAULT_HERO_SPECIALTY];
  const primaryMeta = getDemoCategoryMeta(safeCats[0]);
  const displayBrand = brandName.trim() || primaryMeta.defaultBrand[lang];
  const selectionKey = `${venueMode}:${safeCats.join(',')}`;

  // Pick 2 signature mains + 2 context-matched add-ons (never mixing kofta with shrimp!)
  const dynamicDishes = useMemo<DemoDish[]>(() => {
    const primaryItems = getDemoItemsForCategory(safeCats[0]);
    const mains = primaryItems.filter((i) => !i.isAddon).slice(0, 2);
    const extraMain =
      safeCats.length > 1
        ? getDemoItemsForCategory(safeCats[1]).find((i) => !i.isAddon)
        : undefined;
    const pickedMains = extraMain ? [mains[0], extraMain].filter(Boolean) : mains;
    const addons = primaryItems.filter((i) => i.isAddon).slice(0, 2);
    const combined = [...pickedMains, ...addons];
    return combined.map(toTabletDish);
  }, [selectionKey]);

  const dishLookup = useMemo(() => {
    const map = new Map<string, DemoDish>();
    for (const d of DEMO_MENU_ITEMS) map.set(d.id, toTabletDish(d));
    for (const d of dynamicDishes) map.set(d.id, d);
    return map;
  }, [dynamicDishes]);

  useEffect(() => {
    setCart({});
    setLastAddedToast(null);
  }, [selectionKey]);

  const steps = STEPS_META[lang];
  const activeStep = steps[activeStepIndex] || steps[0];
  const progressPct = ((activeStepIndex + 1) / steps.length) * 100;
  const PrevIcon = isAr ? ArrowRight : ArrowLeft;
  const NextIcon = isAr ? ArrowLeft : ArrowRight;
  const comparePairs = COMPARE_PAIRS[lang];

  const cartEntries = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && dishLookup.has(id))
    .map(([id, qty]) => {
      const dish = dishLookup.get(id)!;
      return { dish, qty, lineTotal: qty * dish.price };
    });

  const totalItems = cartEntries.reduce((sum, entry) => sum + entry.qty, 0);
  const totalPrice = cartEntries.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const freeDelivery = getDemoFreeDeliveryProgress(totalPrice, DEMO_FREE_DELIVERY_THRESHOLD);

  const smartTabletUpsells = useMemo(() => {
    const inCartIds = cartEntries.map((e) => e.dish.id);
    return getSmartUpsellsForCart(inCartIds, safeCats, 3).map(toTabletDish);
  }, [cartEntries.map((e) => e.dish.id).join(','), selectionKey]);

  const triggerToast = (dishName: string) => {
    setLastAddedToast(isAr ? `✓ اتضاف «${dishName}» للسلة` : `✓ Added "${dishName}"`);
  };

  const addItem = (dish: DemoDish) => {
    setCart((prev) => ({ ...prev, [dish.id]: (prev[dish.id] || 0) + 1 }));
    triggerToast(dish.name[lang]);
  };

  const decrementItem = (dishId: string) => {
    setCart((prev) => {
      const next = (prev[dishId] || 0) - 1;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: next };
    });
  };

  const removeItem = (dishId: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[dishId];
      return copy;
    });
  };

  const seedQuickDemoCart = () => {
    const first = dynamicDishes[0];
    const addon = dynamicDishes.find((d) => d.isAddon) || dynamicDishes[1];
    const seed: Record<string, number> = {};
    if (first) seed[first.id] = 1;
    if (addon && addon.id !== first?.id) seed[addon.id] = 1;
    setCart(seed);
    setLastAddedToast(isAr ? '✓ تم إضافة طلب تجريبي سريع' : '✓ Quick sample order added');
  };

  const generatedMessage = (() => {
    const fallbackEntries = dynamicDishes
      .slice(0, 2)
      .map((dish) => ({ dish, qty: 1, lineTotal: dish.price }));
    const effectiveEntries = cartEntries.length > 0 ? cartEntries : fallbackEntries;
    const effectiveTotal = effectiveEntries.reduce((s, e) => s + e.lineTotal, 0);
    const effectiveFree = getDemoFreeDeliveryProgress(effectiveTotal, DEMO_FREE_DELIVERY_THRESHOLD);
    const currency = isAr ? 'ج.م' : 'EGP';
    const header = isAr ? `طلب جديد — ${displayBrand}` : `New Order — ${displayBrand}`;
    const lines = effectiveEntries.map(
      (e) => `• ${e.qty}× ${e.dish.name[lang]} — ${e.lineTotal} ${currency}`
    );
    const perkLine = effectiveFree.unlocked
      ? isAr
        ? 'التوصيل: مجاني (مثال للعرض فقط)'
        : 'Delivery: Free (demo threshold reached)'
      : null;
    const footer = isAr
      ? `الإجمالي التقديري: ${effectiveTotal} ${currency}`
      : `Estimated Total: ${effectiveTotal} ${currency}`;
    return [header, ...lines, ...(perkLine ? [perkLine] : []), footer].join('\n');
  })();

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handlePrimaryNext = () => {
    if (activeStepIndex === 0) {
      setActiveStepIndex(1);
    } else if (activeStepIndex === 1) {
      if (totalItems === 0) {
        seedQuickDemoCart();
      }
      setActiveStepIndex(2);
    } else if (activeStepIndex === 2) {
      if (totalItems === 0) {
        seedQuickDemoCart();
      }
      setActiveStepIndex(3);
    } else {
      onOpenChallenge();
    }
  };

  const primaryCtaLabel = (() => {
    if (activeStepIndex === 0) return isAr ? 'افتح المنيو وجرّب' : 'Open Menu Demo';
    if (activeStepIndex === 1) {
      return totalItems > 0
        ? isAr
          ? `راجع السلة (${totalItems})`
          : `Review Cart (${totalItems})`
        : isAr
          ? 'جرّب السلة بطلب سريع'
          : 'Try Cart with Sample';
    }
    if (activeStepIndex === 2) return isAr ? 'جهّز رسالة واتساب' : 'Build WhatsApp Order';
    return isAr ? 'شوف فرعك باسم مطعمك دلوقتي' : 'See Your Storefront Live';
  })();

  return (
    <section
      id="problem"
      className="smh-navy-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-12 sm:py-16"
      aria-labelledby="problem-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean Header + 2-Tab Switcher */}
        <div className="smh-rv flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold text-[#FCD978]">
              <span className="h-px w-5 bg-[#DBA434]/75" aria-hidden="true" />
              <span>{isAr ? 'ثانياً · رحلة العميل من فيسبوك للطلب' : '02 · From Facebook Ad to Order'}</span>
            </p>
            <h2
              id="problem-heading"
              className="mt-2 text-balance text-2xl font-bold leading-[1.35] text-white sm:text-[2.05rem]"
            >
              {isAr ? (
                <>
                  من <span className="text-[#60A5FA]">إعلان فيسبوك</span>… لطلب جاهز على{' '}
                  <span className="text-[#4ADE80]">واتساب</span>
                </>
              ) : (
                <>
                  From <span className="text-[#60A5FA]">Facebook Ad</span> to a Ready{' '}
                  <span className="text-[#4ADE80]">WhatsApp</span> Order
                </>
              )}
            </h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#D3D3D3] sm:text-[15px]">
              {isAr
                ? 'جرّب بنفسك: اضغط «اطلب الآن» جوه البوست، أضف صنف، وشوف رسالة واتساب بتتكوّن فوراً.'
                : 'Try it yourself: tap “Order Now” inside the post, add dishes, and watch WhatsApp build live.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isAr ? 'طريقة العرض' : 'View mode'}
            className="inline-flex shrink-0 gap-1 self-start rounded-xl border border-[#D3D3D3]/16 bg-[#020D1E] p-1 lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'journey'}
              onClick={() => setViewMode('journey')}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors ${
                viewMode === 'journey'
                  ? 'bg-[#DBA434] text-[#020D1E]'
                  : 'text-[#D3D3D3] hover:bg-white/8 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? 'تجربة تفاعلية' : 'Live Flow'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'compare'}
              onClick={() => setViewMode('compare')}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors ${
                viewMode === 'compare'
                  ? 'bg-[#DBA434] text-[#020D1E]'
                  : 'text-[#D3D3D3] hover:bg-white/8 hover:text-white'
              }`}
            >
              <MoveHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? 'قبل / بعد' : 'Before / After'}</span>
            </button>
          </div>
        </div>

        {viewMode === 'journey' ? (
          <div className="mt-6 space-y-4">
            {/* Balanced 2x2 mobile / 4-row desktop pipeline with live cart badge */}
            <div className="rounded-2xl border border-[#D3D3D3]/14 bg-[#020D1E]/90 p-3 sm:p-4">
              <div className="mb-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="smh-gold-gradient h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx === activeStepIndex;
                  const isDone = idx < activeStepIndex;
                  const showCount = idx === 2 && totalItems > 0;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      aria-pressed={isActive}
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start transition-colors duration-150 ${
                        isActive
                          ? 'border-[#DBA434] bg-[#DBA434]/16 text-[#FCD978]'
                          : isDone
                          ? 'border-[#074C40]/80 bg-[#074C40]/25 text-white hover:border-[#DBA434]/50'
                          : 'border-[#D3D3D3]/14 bg-white/[0.03] text-[#D3D3D3] hover:border-[#DBA434]/45 hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs ${
                            isActive
                              ? 'bg-[#DBA434] text-[#020D1E]'
                              : isDone
                              ? 'bg-[#074C40] text-[#FCD978]'
                              : 'bg-white/8 text-[#D3D3D3]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-semibold opacity-75 tabular-nums">
                            {step.num}
                          </span>
                          <span className="block whitespace-nowrap text-[13px] font-bold">
                            {step.shortLabel}
                          </span>
                        </span>
                      </span>
                      {showCount && (
                        <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#DBA434] px-1.5 text-[11px] font-extrabold text-[#020D1E] tabular-nums">
                          {totalItems}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Single-Frame Workspace */}
            <SmhCard className="rounded-2xl border border-[#DBA434]/36 bg-[#041229] p-4 sm:p-6">
              <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-7">
                {/* Interactive Live Stage inside a Sleek Brushed-Aluminum Tablet / iPad Frame */}
                <div className="lg:order-2 lg:col-span-7">
                  <div
                    data-testid="flow-tablet-frame"
                    className="rounded-[1.4rem] border border-[#8A94A6]/50 bg-gradient-to-b from-[#2B3240] via-[#121722] to-[#1E2430] p-[6px] shadow-[0_28px_72px_-18px_rgba(2,13,30,0.92),0_0_0_1px_rgba(255,255,255,0.1)_inset] sm:rounded-[2rem] sm:p-[10px]"
                  >
                    <div className="overflow-hidden rounded-[1.05rem] bg-[#0B1220] ring-1 ring-white/10 sm:rounded-[1.45rem]">
                      {/* Tablet Top Chrome Bar: Camera Dot + Interactive Breadcrumb */}
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0A101B] px-3 py-2 sm:px-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-[#192334] ring-1 ring-[#334155]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]/65" />
                          </span>
                          <div className="smh-no-scrollbar flex items-center gap-1 overflow-x-auto text-[10px] font-bold sm:text-[10.5px]">
                            {steps.map((s, idx) => {
                              const current = idx === activeStepIndex;
                              const done = idx < activeStepIndex;
                              return (
                                <button
                                  key={s.num}
                                  type="button"
                                  onClick={() => setActiveStepIndex(idx)}
                                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors ${
                                    current
                                      ? 'bg-[#DBA434]/20 text-[#FCD978]'
                                      : done
                                      ? 'text-[#4ADE80]/90 hover:text-white'
                                      : 'text-[#94A3B8] hover:text-white'
                                  }`}
                                >
                                  <span>{isAr ? s.shortLabel.replace('إعلان ', '') : s.shortLabel.replace(' Ad', '')}</span>
                                  {idx < steps.length - 1 && (
                                    <span aria-hidden="true" className="opacity-40">
                                      {isAr ? '‹' : '›'}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] font-semibold text-[#CBD5E1] sm:inline-flex">
                          {isAr ? 'معاينة تابلت' : 'Tablet View'}
                        </span>
                      </div>

                      {/* Tablet Inner Screen Area */}
                      <div
                        key={activeStepIndex}
                        className="smh-fade-in bg-[#061124] p-2.5 sm:p-4"
                      >
                        {/* STEP 01: Realistic Facebook Sponsored Feed Post — Single Unmistakable CTA */}
                        {activeStepIndex === 0 && (
                          <div
                            data-testid="fb-ad-card"
                            className="mx-auto max-w-[460px] overflow-hidden rounded-xl border border-[#3E4042]/80 bg-[#242526] text-[#E4E6EB] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)] lg:max-w-none"
                          >
                            {/* Subtle Facebook App Chrome Header */}
                            <div className="flex items-center justify-between border-b border-[#3A3B3C] bg-[#1C1E21] px-3.5 py-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1877F2] font-sans text-[13px] font-black leading-none text-white"
                                  aria-hidden="true"
                                >
                                  f
                                </span>
                                <span className="text-[11px] font-bold text-[#E4E6EB]">
                                  {isAr ? 'معاينة منشور فيسبوك' : 'Facebook Feed Preview'}
                                </span>
                              </div>
                              <span className="rounded-md bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-[#B0B3B8]">
                                {isAr ? 'إعلان تجريبي' : 'Demo Ad'}
                              </span>
                            </div>

                            {/* Post Author Row */}
                            <div className="flex items-center justify-between gap-3 px-3.5 pb-2.5 pt-3">
                              <div className="flex items-center gap-2.5">
                                {logoUrl ? (
                                  <span
                                    className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border p-0.5"
                                    style={{
                                      backgroundColor: getLogoContainerStyle(logoPalette?.logoSurface).backgroundColor,
                                      borderColor: logoPalette?.accent || 'rgba(219,164,52,0.75)',
                                    }}
                                  >
                                    <img
                                      src={logoUrl}
                                      alt={displayBrand}
                                      className="h-full w-full object-contain"
                                    />
                                  </span>
                                ) : (
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DBA434]/60 bg-[#081C40] text-[#FCD978]">
                                    <Utensils className="h-4 w-4" aria-hidden="true" />
                                  </span>
                                )}
                                <div className="leading-tight">
                                  <p
                                    className="text-[13px] font-bold text-[#E4E6EB]"
                                    data-testid="fb-ad-brand"
                                  >
                                    {displayBrand}
                                  </p>
                                  <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#B0B3B8]">
                                    <span>{isAr ? 'مُموّل' : 'Sponsored'}</span>
                                    <span aria-hidden="true">·</span>
                                    <Globe className="h-3 w-3" aria-hidden="true" />
                                  </p>
                                </div>
                              </div>
                              <MoreHorizontal className="h-4 w-4 text-[#B0B3B8]" aria-hidden="true" />
                            </div>

                            {/* Realistic Short Facebook Ad Copy */}
                            <p className="px-3.5 pb-2.5 text-[13px] leading-[1.6] text-[#E4E6EB]">
                              {isAr
                                ? `نفسك في ${primaryMeta.label.ar}؟ شوف منيو «${displayBrand}» بالأسعار واطلب في ثواني — من غير رسائل ولا انتظار.`
                                : `Craving ${primaryMeta.label.en}? Browse "${displayBrand}" with clear prices and order in seconds — zero waiting.`}
                            </p>

                            {/* Edge-to-Edge Appetizing Food Photo matched to Hero specialty */}
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#18191A]">
                              <img
                                key={primaryMeta.heroImage}
                                src={primaryMeta.heroImage}
                                alt={
                                  isAr
                                    ? `${displayBrand} — ${primaryMeta.label.ar}`
                                    : `${displayBrand} — ${primaryMeta.label.en}`
                                }
                                className="smh-fade-in h-full w-full object-cover object-center"
                                loading="lazy"
                              />
                            </div>

                            {/* Classic Facebook Link-Preview CTA Strip */}
                            <div className="flex flex-col gap-2.5 border-b border-[#3A3B3C] bg-[#303234] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                              <div className="min-w-0">
                                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#B0B3B8]">
                                  {isAr ? 'منيو مباشر · أسعار واضحة' : 'ORDER.YOURBRAND.MENU'}
                                </p>
                                <p className="truncate text-[13px] font-bold text-white">
                                  {isAr ? `${displayBrand} — اطلب مباشرة` : `${displayBrand} — order direct`}
                                </p>
                              </div>
                              <button
                                type="button"
                                data-testid="flow-ad-order-btn"
                                onClick={() => {
                                  setOpenedFromFb(true);
                                  setActiveStepIndex(1);
                                }}
                                className="smh-btn-glow inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#DBA434] px-4 text-xs font-extrabold text-[#020D1E] transition-colors hover:bg-[#FCD978] sm:w-auto"
                              >
                                <span>{isAr ? 'اطلب الآن' : 'Order Now'}</span>
                                <NextIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            {/* Subtle Honest Facebook Action Bar (NO fake likes/comments counts) */}
                            <div
                              aria-hidden="true"
                              className="grid grid-cols-3 px-2 py-1.5 text-[11.5px] font-semibold text-[#B0B3B8]"
                            >
                              <div className="flex items-center justify-center gap-1.5 rounded-md py-1">
                                <ThumbsUp className="h-3.5 w-3.5" />
                                <span>{isAr ? 'إعجاب' : 'Like'}</span>
                              </div>
                              <div className="flex items-center justify-center gap-1.5 rounded-md py-1">
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>{isAr ? 'تعليق' : 'Comment'}</span>
                              </div>
                              <div className="flex items-center justify-center gap-1.5 rounded-md py-1">
                                <Share2 className="h-3.5 w-3.5" />
                                <span>{isAr ? 'مشاركة' : 'Share'}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* STEP 02: REAL Clickable Menu with Instant Cart Feedback */}
                        {activeStepIndex === 1 && (
                          <div className="space-y-2.5 rounded-xl border border-[#DBA434]/28 bg-[#020D1E] p-3 sm:p-4">
                            {openedFromFb && (
                              <div className="flex items-center gap-2 rounded-lg border border-[#1877F2]/35 bg-[#1877F2]/12 px-3 py-1.5 text-[11.5px] font-semibold text-[#BFDBFE]">
                                <span
                                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1877F2] font-sans text-[10px] font-black leading-none text-white"
                                  aria-hidden="true"
                                >
                                  f
                                </span>
                                <span>
                                  {isAr
                                    ? 'اتفتح مباشرة من إعلان فيسبوك — اختار أصنافك دلوقتي'
                                    : 'Opened straight from the Facebook ad — pick your items below'}
                                </span>
                              </div>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#FCD978]">
                                {isAr ? 'اضغط «أضف» للتجربة (أسعار تجريبية)' : 'Tap Add to try (demo prices)'}
                              </span>
                              {lastAddedToast ? (
                                <span
                                  role="status"
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/18 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300"
                                >
                                  {lastAddedToast}
                                </span>
                              ) : (
                                <span className="text-[11px] text-[#D3D3D3]/70">
                                  {isAr ? `في السلة: ${totalItems}` : `In cart: ${totalItems}`}
                                </span>
                              )}
                            </div>

                            <div className="space-y-2">
                              {dynamicDishes.map((dish) => {
                                const qty = cart[dish.id] || 0;
                                return (
                                  <div
                                    key={dish.id}
                                    className={`flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${
                                      qty > 0
                                        ? 'border-[#DBA434]/55 bg-[#081C40]'
                                        : 'border-white/10 bg-[#081C40]/65'
                                    }`}
                                  >
                                    <img
                                      src={dish.image}
                                      alt={dish.name[lang]}
                                      className="aspect-[4/3] w-20 shrink-0 rounded-lg object-cover"
                                      loading="lazy"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-sm font-bold text-white">
                                        {dish.name[lang]}
                                      </p>
                                      <p className="truncate text-[11px] text-[#D3D3D3]/80">
                                        {dish.note[lang]}
                                      </p>
                                      <p className="mt-0.5 text-xs font-bold text-[#FCD978] tabular-nums">
                                        {dish.price} {isAr ? 'ج.م' : 'EGP'}
                                      </p>
                                    </div>

                                    {qty === 0 ? (
                                      <button
                                        type="button"
                                        data-testid={`flow-add-${dish.id}`}
                                        onClick={() => addItem(dish)}
                                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#DBA434] px-3 text-xs font-bold text-[#020D1E] transition-colors hover:bg-[#FCD978]"
                                      >
                                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>{isAr ? 'أضف' : 'Add'}</span>
                                      </button>
                                    ) : (
                                      <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#DBA434]/50 bg-[#020D1E] p-1">
                                        <button
                                          type="button"
                                          aria-label={isAr ? `تقليل ${dish.name.ar}` : `Decrease ${dish.name.en}`}
                                          onClick={() => decrementItem(dish.id)}
                                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#D3D3D3] hover:bg-white/10 hover:text-white"
                                        >
                                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                        <span className="min-w-[20px] text-center text-xs font-bold text-[#FCD978] tabular-nums">
                                          {qty}
                                        </span>
                                        <button
                                          type="button"
                                          aria-label={isAr ? `زيادة ${dish.name.ar}` : `Increase ${dish.name.en}`}
                                          onClick={() => addItem(dish)}
                                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-[#DBA434] text-[#020D1E] hover:bg-[#FCD978]"
                                        >
                                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* STEP 03: REAL Live Cart Editor */}
                        {activeStepIndex === 2 && (
                          <div className="space-y-2.5 rounded-xl border border-[#DBA434]/28 bg-[#020D1E] p-3 sm:p-4">
                            {cartEntries.length === 0 ? (
                              <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                                <ShoppingBag className="h-8 w-8 text-[#FCD978]/70" aria-hidden="true" />
                                <p className="text-sm font-medium text-[#D3D3D3]">
                                  {isAr
                                    ? 'السلة لسه فاضية — أضف صنف أو جرّب طلب جاهز'
                                    : 'Your cart is empty — add an item or load a sample'}
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={seedQuickDemoCart}
                                    className="cursor-pointer rounded-lg bg-[#DBA434] px-3.5 py-2 text-xs font-bold text-[#020D1E] hover:bg-[#FCD978]"
                                  >
                                    {isAr ? 'أضف طلب تجريبي سريع' : 'Load quick sample'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setActiveStepIndex(1)}
                                    className="cursor-pointer rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#DBA434]"
                                  >
                                    {isAr ? 'ارجع للمنيو' : 'Back to Menu'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="space-y-2">
                                  {cartEntries.map(({ dish, qty, lineTotal }) => (
                                    <div
                                      key={dish.id}
                                      className="flex items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-[#081C40] px-3 py-2.5"
                                    >
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <img
                                          src={dish.image}
                                          alt={dish.name[lang]}
                                          className="h-11 w-14 shrink-0 rounded-lg object-cover"
                                          loading="lazy"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="min-w-0">
                                          <p className="truncate text-xs font-bold text-white sm:text-sm">
                                            {dish.name[lang]}
                                          </p>
                                          <p className="text-[11px] font-semibold text-[#FCD978] tabular-nums">
                                            {lineTotal} {isAr ? 'ج.م' : 'EGP'}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex shrink-0 items-center gap-1.5">
                                        <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/14 bg-[#020D1E] p-0.5">
                                          <button
                                            type="button"
                                            aria-label={isAr ? `تقليل ${dish.name.ar}` : `Decrease ${dish.name.en}`}
                                            onClick={() => decrementItem(dish.id)}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#D3D3D3] hover:bg-white/10"
                                          >
                                            <Minus className="h-3 w-3" aria-hidden="true" />
                                          </button>
                                          <span className="min-w-[20px] text-center text-xs font-bold text-white tabular-nums">
                                            {qty}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label={isAr ? `زيادة ${dish.name.ar}` : `Increase ${dish.name.en}`}
                                            onClick={() => addItem(dish)}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#FCD978] hover:bg-white/10"
                                          >
                                            <Plus className="h-3 w-3" aria-hidden="true" />
                                          </button>
                                        </div>
                                        <button
                                          type="button"
                                          aria-label={isAr ? `حذف ${dish.name.ar}` : `Remove ${dish.name.en}`}
                                          onClick={() => removeItem(dish.id)}
                                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-rose-300/80 hover:bg-rose-500/15 hover:text-rose-200"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Free Delivery Progress Bar (Demo Example) */}
                                <div
                                  data-testid="tablet-free-delivery-bar"
                                  className={`rounded-xl border px-3 py-2.5 ${
                                    freeDelivery.unlocked
                                      ? 'border-emerald-400/50 bg-emerald-500/12'
                                      : 'border-[#DBA434]/35 bg-[#081C40]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                    <span
                                      className={
                                        freeDelivery.unlocked ? 'text-emerald-300' : 'text-[#FCD978]'
                                      }
                                    >
                                      {freeDelivery.unlocked
                                        ? isAr
                                          ? '✓ مبروك! وصلت للتوصيل المجاني (مثال)'
                                          : '✓ Free delivery unlocked (demo)'
                                        : isAr
                                        ? `باقي ${freeDelivery.remaining} ج.م للتوصيل المجاني (مثال)`
                                        : `Add ${freeDelivery.remaining} EGP for free delivery`}
                                    </span>
                                    <span className="tabular-nums text-[11px] text-[#D3D3D3]">
                                      {freeDelivery.progressPct}%
                                    </span>
                                  </div>
                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                                    <div
                                      className={`h-full rounded-full transition-all duration-300 ${
                                        freeDelivery.unlocked ? 'bg-emerald-400' : 'bg-[#DBA434]'
                                      }`}
                                      style={{ width: `${freeDelivery.progressPct}%` }}
                                    />
                                  </div>
                                </div>

                                {/* Smart Add-ons inside Tablet Cart */}
                                {smartTabletUpsells.length > 0 && (
                                  <div className="rounded-xl border border-dashed border-[#DBA434]/35 bg-[#041229] p-2.5">
                                    <p className="mb-2 text-[11px] font-bold text-[#FCD978]">
                                      {freeDelivery.unlocked
                                        ? isAr
                                          ? 'كمّل طلبك بإضافات سريعة'
                                          : 'Complete your order'
                                        : isAr
                                        ? 'أضف إضافات وقرّب للتوصيل المجاني'
                                        : 'Quick add-ons toward free delivery'}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {smartTabletUpsells.map((extra) => (
                                        <button
                                          key={extra.id}
                                          type="button"
                                          onClick={() => addItem(extra)}
                                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-[#081C40] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:border-[#DBA434] hover:text-[#FCD978]"
                                        >
                                          <Plus className="h-3 w-3 text-[#DBA434]" aria-hidden="true" />
                                          <span>{extra.name[lang]}</span>
                                          <span className="tabular-nums text-[#FCD978]">
                                            {extra.price} {isAr ? 'ج.م' : 'EGP'}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-center justify-between rounded-xl border border-[#DBA434]/45 bg-[#DBA434]/12 px-4 py-3 text-sm font-bold tabular-nums">
                                  <span className="text-white">
                                    {isAr
                                      ? `الإجمالي (${
                                          totalItems === 1
                                            ? 'صنف واحد'
                                            : totalItems === 2
                                              ? 'صنفين'
                                              : totalItems >= 3 && totalItems <= 10
                                                ? `${totalItems} أصناف`
                                                : `${totalItems} صنف`
                                        })`
                                      : `Total (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`}
                                  </span>
                                  <span className="text-base text-[#FCD978]">
                                    {totalPrice} {isAr ? 'ج.م' : 'EGP'}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        )}

                        {/* STEP 04: LIVE Generated WhatsApp Order Bubble + Copy */}
                        {activeStepIndex === 3 && (
                          <div className="rounded-xl border border-[#074C40] bg-[#020D1E] p-3 sm:p-4">
                            <div className="mb-2.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4ADE80]">
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {isAr
                                    ? 'الرسالة اتجهّزت فعلاً من اختيارك'
                                    : 'Built live from your selections'}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={handleCopyMessage}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#FCD978]/60"
                              >
                                {copied ? (
                                  <>
                                    <Check className="h-3 w-3 text-[#4ADE80]" aria-hidden="true" />
                                    <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3 text-[#FCD978]" aria-hidden="true" />
                                    <span>{isAr ? 'نسخ الرسالة' : 'Copy'}</span>
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="rounded-xl border border-[#074C40] bg-[#07362E]/90 p-4 text-[13px] leading-[1.8] text-[#ECFDF5] tabular-nums">
                              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[#FCD978]">
                                <MessageSquareText className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                                <span>
                                  {isAr
                                    ? 'معاينة رسالة واتساب الجاهزة'
                                    : 'WhatsApp Order Preview'}
                                </span>
                              </p>
                              <p className="whitespace-pre-line">{generatedMessage}</p>
                            </div>

                            <p className="mt-2.5 text-[11px] leading-relaxed text-[#D3D3D3]/75">
                              {isAr
                                ? 'توضيح: في الموقع الفعلي لعملائك، الرسالة بتفتح مباشرة على رقم واتساب مطعمك للمراجعة والإرسال.'
                                : 'Note: on your live site, this opens directly in WhatsApp addressed to your business number.'}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Subtle Tablet Home Indicator Bar */}
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-center bg-[#061124] pb-2 pt-0.5"
                      >
                        <span className="h-[3.5px] w-24 rounded-full bg-white/25 sm:w-32" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Clear Copy & Action Column — Zero Duplicate CTAs */}
                <div className="flex flex-col justify-between lg:order-1 lg:col-span-5">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD978] tabular-nums">
                      <activeStep.icon className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isAr ? `الخطوة ${activeStep.num} من 04` : `Step ${activeStep.num} of 04`}
                      </span>
                    </p>
                    <h3 className="mt-2 text-balance text-xl font-bold leading-snug text-white sm:text-[1.55rem]">
                      {activeStep.headline}
                    </h3>
                    <p className="mt-2.5 text-sm font-medium leading-[1.75] text-[#D3D3D3] sm:text-[15px]">
                      {activeStep.body}
                    </p>
                    <div
                      data-testid={`flow-owner-benefit-${activeStep.num}`}
                      className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#DBA434]/30 bg-[#020D1E]/85 px-3 py-2.5 text-[12px] font-semibold leading-relaxed text-[#FCD978]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                      <span>
                        <span className="text-white/90">{isAr ? 'الفايدة لمحلك: ' : 'Why it helps: '}</span>
                        {activeStep.ownerBenefit}
                      </span>
                    </div>
                  </div>

                  {/* Single Primary Progression Button (Step 01 uses the single CTA inside the ad card) */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#D3D3D3]/14 pt-4">
                    {activeStepIndex === 0 ? (
                      <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#FCD978]">
                        <NextIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isAr
                            ? 'اضغط «اطلب الآن» جوه بوست فيسبوك عشان يفتح المنيو'
                            : 'Tap “Order Now” inside the Facebook post to open the menu'}
                        </span>
                      </p>
                    ) : (
                      <div className="flex w-full flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handlePrimaryNext}
                            className="smh-btn-glow smh-btn-primary inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-bold text-[#020D1E] sm:flex-none sm:text-sm"
                          >
                            {activeStepIndex === 3 && (
                              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>{primaryCtaLabel}</span>
                            {activeStepIndex < 3 && (
                              <NextIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#D3D3D3]/20 px-4 text-xs font-semibold text-white transition-colors hover:border-[#DBA434]"
                          >
                            <PrevIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isAr ? 'السابق' : 'Back'}</span>
                          </button>
                        </div>
                        {activeStepIndex === 3 && (
                          <p className="text-[11px] font-medium text-[#D3D3D3]/80">
                            {isAr
                              ? 'معاينة مجانية باسم مطعمك ولوجوك — بدون أي التزام.'
                              : 'Free preview with your brand & logo — zero commitment.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SmhCard>
          </div>
        ) : (
          /* Persuasive Before / After Comparison with Matched-Pair Photography & Value Bridge */
          <div className="mt-6 space-y-4">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {comparePairs.map((pair, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-[#DBA434]/22 bg-[#020D1E] px-4 py-3.5"
                >
                  <span className="text-[11.5px] font-medium leading-relaxed text-rose-300/90 line-through decoration-rose-400/60">
                    {pair.before}
                  </span>
                  <span className="flex items-start gap-2 text-[12.5px] font-bold leading-snug text-[#FCD978] sm:text-[13px]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                    <span>{pair.after}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#DBA434]/38 bg-[#020D1E] p-3 text-white sm:p-4">
              <div className="mx-auto max-w-3xl">
                <BeforeAfterSlider
                  lang={lang}
                  compact
                  beforeImage={beforeRealisticImg}
                  afterImage={afterRealisticImg}
                  afterPreview={
                    dynamicDishes[0]
                      ? {
                          brandName: displayBrand,
                          dishName: dynamicDishes[0].name[lang],
                          dishPrice: dynamicDishes[0].price,
                          dishImage: dynamicDishes[0].image,
                          dishes: dynamicDishes.slice(0, 2).map((d) => ({
                            name: d.name[lang],
                            price: d.price,
                            image: d.image,
                          })),
                          logoUrl,
                        }
                      : undefined
                  }
                  beforeLabel={
                    isAr
                      ? 'قبل: زبون متحيّر بيعمل زووم في منيو قديم ومستني رد'
                      : 'Before: Frustrated guest squinting at a menu waiting for replies'
                  }
                  afterLabel={
                    isAr
                      ? 'بعد: نفس العميل بيطلب براحة وسرعة بضغطة واحدة عبر SMH'
                      : 'After: Same guest ordering effortlessly in one tap with SMH'
                  }
                  hint={
                    isAr
                      ? 'اسحب الشريط يمين وشمال وشوف الفرق على نفس العميل'
                      : 'Drag left or right to compare the exact same moment'
                  }
                  ariaLabel={
                    isAr
                      ? 'مقارنة تجربة العميل قبل وبعد SMH'
                      : 'Compare customer ordering experience before and after SMH'
                  }
                />
              </div>
            </div>

            {/* Owner ↔ Customer Linked Value Bridge */}
            <div
              data-testid="compare-value-bridge"
              className="rounded-2xl border border-[#DBA434]/28 bg-[#041229] p-4 sm:p-5"
            >
              <p className="text-center text-xs font-extrabold leading-relaxed text-[#FCD978] sm:text-sm">
                {VALUE_BRIDGE[lang].bridgeHeadline}
              </p>
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DBA434]/25 bg-[#020D1E]/90 p-3.5">
                  <p className="text-xs font-extrabold text-[#FCD978] sm:text-[13px]">
                    {VALUE_BRIDGE[lang].ownerTitle}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-[#E6EBF0]">
                    {VALUE_BRIDGE[lang].ownerPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DBA434]" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#4ADE80]/22 bg-[#020D1E]/90 p-3.5">
                  <p className="text-xs font-extrabold text-[#4ADE80] sm:text-[13px]">
                    {VALUE_BRIDGE[lang].customerTitle}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-[#E6EBF0]">
                    {VALUE_BRIDGE[lang].customerPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Same Order Twice: 10 Chaotic Messages vs 1 Structured WhatsApp Order */}
            {dynamicDishes[0] && (
              <div
                data-testid="compare-ten-vs-one"
                className="rounded-2xl border border-[#DBA434]/32 bg-[#020D1E] p-4 sm:p-5"
              >
                <div className="mb-3.5 text-center">
                  <p className="text-[11px] font-bold text-[#FCD978]">
                    {isAr ? 'نفس الطلب مرتين — مثال توضيحي' : 'The exact same order, twice (demo)'}
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-white sm:text-lg">
                    {isAr
                      ? 'رسايل متفرّقة ضايعة… مقابل رسالة واحدة كاملة'
                      : 'Scattered chat messages… vs one complete order'}
                  </h3>
                </div>

                <div className="grid gap-3.5 md:grid-cols-2">
                  {/* Chaotic 8-message chat */}
                  <div className="flex flex-col rounded-xl border border-rose-500/30 bg-[#0A1628] p-3.5">
                    <p className="mb-2.5 flex items-center justify-between text-xs font-extrabold text-rose-300">
                      <span>{isAr ? 'الطريقة الحالية (رسايل طويلة)' : 'Old way (long chat thread)'}</span>
                      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px]">
                        {isAr ? '٨ رسائل' : '8 messages'}
                      </span>
                    </p>
                    <div className="flex flex-col space-y-1.5 text-[11px] leading-snug">
                      {(isAr
                        ? [
                            { from: 'c', text: 'مساء الخير، عايز أطلب' },
                            { from: 's', text: 'أهلاً، تحب تاكل إيه؟' },
                            { from: 'c', text: `${dynamicDishes[0].name.ar}` },
                            { from: 's', text: 'كام واحد؟ توصيل ولا استلام؟' },
                            { from: 'c', text: 'اتنين، توصيل سموحة' },
                            { from: 's', text: 'العنوان بالتفصيل؟ كاش ولا إنستاباي؟' },
                            { from: 'c', text: 'شارع فوزي معاذ، كاش' },
                            { from: 's', text: `تمام، ${dynamicDishes[0].price * 2} ج.م والتوصيل 40 د` },
                          ]
                        : [
                            { from: 'c', text: 'Hi, I want to order' },
                            { from: 's', text: 'Hey! What would you like?' },
                            { from: 'c', text: `${dynamicDishes[0].name.en}` },
                            { from: 's', text: 'How many? Delivery or pickup?' },
                            { from: 'c', text: 'Two, delivery to Smouha' },
                            { from: 's', text: 'Full address? Cash or InstaPay?' },
                            { from: 'c', text: 'Fawzy Moaz St, Cash' },
                            { from: 's', text: `OK, ${dynamicDishes[0].price * 2} EGP · 40m` },
                          ]
                      ).map((msg, i) => (
                        <div
                          key={i}
                          className={`w-fit max-w-[85%] rounded-xl px-3 py-1.5 ${
                            msg.from === 'c'
                              ? 'ms-auto rounded-se-sm bg-[#1B314E] text-[#E6EBF0]'
                              : 'me-auto rounded-ss-sm bg-white/10 text-[#CBD5E1]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 border-t border-white/10 pt-2 text-[11px] font-medium text-rose-300/90">
                      {isAr
                        ? 'السعر والعنوان والدفع اتقالوا في الآخر… والطلب ممكن يوصل ناقص.'
                        : 'Price, address, and payment arrive last — risking delays or mistakes.'}
                    </p>
                  </div>

                  {/* Clean 1-message structured WhatsApp order */}
                  <div className="flex flex-col justify-between rounded-xl border border-emerald-500/35 bg-[#072620]/65 p-3.5">
                    <div>
                      <p className="mb-2.5 flex items-center justify-between text-xs font-extrabold text-emerald-300">
                        <span>{isAr ? 'الطريقة الجديدة (عبر SMH)' : 'New way (via SMH)'}</span>
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px]">
                          {isAr ? 'رسالة واحدة' : '1 message'}
                        </span>
                      </p>

                      <div className="whitespace-pre-line rounded-xl rounded-se-sm bg-[#005C4B] p-3 text-[11.5px] leading-relaxed text-[#E9EDEF] shadow-md tabular-nums">
                        {isAr
                          ? `طلب جديد · ${displayBrand}
توصيل · فرع سموحة · كاش عند الاستلام
──────────────
• 2× ${dynamicDishes[0].name.ar} = ${dynamicDishes[0].price * 2} ج.م
الإجمالي التقديري: ${dynamicDishes[0].price * 2} ج.م
الاسم: (مثال) · سموحة
كود المصدر: ad-${safeCats[0]}-offer`
                          : `New Order · ${displayBrand}
Delivery · Smouha · Cash on delivery
──────────────
• 2× ${dynamicDishes[0].name.en} = ${dynamicDishes[0].price * 2} EGP
Estimated Total: ${dynamicDishes[0].price * 2} EGP
Name: (Demo) · Smouha
Source tag: ad-${safeCats[0]}-offer`}
                      </div>
                    </div>

                    <p className="mt-3 border-t border-emerald-400/20 pt-2 text-[11px] font-semibold text-emerald-200">
                      {isAr
                        ? 'الزبون راجع السعر والطلب قبل الإرسال، ومطعمك استلمه كامل ومعروف جاي من أنهي إعلان.'
                        : 'Guest sees total before sending; your kitchen gets every detail plus ad source tag.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quiet Public Footer Bar — Routes to Public Specialty Gallery ONLY (NO SMH team hub link!) */}
        <div className="smh-rv mt-5 flex flex-col gap-3 rounded-2xl border border-[#D3D3D3]/14 bg-[#020D1E]/90 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs font-medium text-[#D3D3D3] sm:text-sm">
            {isAr
              ? 'عايز تشوف أشكال جاهزة لمجالات تانية (برجر، بيتزا، كريب، بحري، كافيه)؟'
              : 'Want to browse ready landing pages (burger, pizza, crepe, seafood, cafe)?'}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DBA434]/45 bg-[#081C40] px-4 text-xs font-bold text-[#FCD978] transition-colors hover:bg-[#DBA434] hover:text-[#020D1E]"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'معرض التخصصات' : 'Specialty Gallery'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
