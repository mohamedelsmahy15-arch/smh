import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  HelpCircle,
  LayoutGrid,
  MessageSquareText,
  MoveHorizontal,
  Search,
  ShoppingBag,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { SmhLang } from '../../utils/smhSite';
import { SmhCard } from './SmhCard';
import { BeforeAfterSlider } from './BeforeAfterSlider';

type ProblemViewMode = 'journey' | 'compare';

interface SmhProblemFlowProps {
  lang: SmhLang;
  onOpenChallenge: () => void;
  onOpenHub: () => void;
}

interface JourneyStage {
  num: string;
  label: string;
  headline: string;
  body: string;
  ctaLabel?: string;
  ctaAction?: 'hero' | 'operations' | 'challenge';
  icon: typeof HelpCircle;
  iconAnim: string;
}

const STAGES_BY_LANG: Record<SmhLang, JourneyStage[]> = {
  ar: [
    {
      num: '01',
      label: 'جعان ومحتار',
      headline: 'جعان ومحتار.',
      body: 'شاف إعلانك بالليل وعايز يطلب فوراً، بس مش لاقي رابط واضح يفتحله المنيو في ثانية.',
      icon: HelpCircle,
      iconAnim: 'smh-ico-gelato',
    },
    {
      num: '02',
      label: 'بيدوّر وسط السوشيال',
      headline: 'بيدوّر وسط السوشيال.',
      body: 'بوستات قديمة، صور منيو صغيرة، وأسئلة متكررة: «فين المنيو؟»، «السعر كام؟»، «فيه توصيل؟».',
      icon: Search,
      iconAnim: 'smh-ico-eye',
    },
    {
      num: '03',
      label: 'لقى منيو واضح',
      headline: 'لقى منيو واضح.',
      body: 'فتح لينك واحد منظّم فيه صور حقيقية للأصناف ووصف مختصر وأسعار واضحة بالجنيه المصري.',
      ctaLabel: 'جرّب المنيو في الهيرو',
      ctaAction: 'hero',
      icon: Sparkles,
      iconAnim: 'smh-ico-browser',
    },
    {
      num: '04',
      label: 'اختار وراجع طلبه',
      headline: 'اختار وراجع طلبه.',
      body: 'اختار الأصناف والكميات، راجع الإجمالي بالجنيه المصري، وشاف رسالة واتساب جاهزة ومرتّبة.',
      ctaLabel: 'ابدأ التحدي باسم مكانك',
      ctaAction: 'challenge',
      icon: ShoppingBag,
      iconAnim: 'smh-ico-wa',
    },
    {
      num: '05',
      label: 'الطلب في التجهيز',
      headline: 'الطلب في مرحلة التجهيز.',
      body: 'تفاصيل واضحة بدون إعادة كتابة يدوية — ولو مطعمك كبر بنربطلك الكاشير وشاشة المطبخ في نظام واحد.',
      ctaLabel: 'شوف نظام المطبخ والعمليات',
      ctaAction: 'operations',
      icon: ChefHat,
      iconAnim: 'smh-ico-gear',
    },
  ],
  en: [
    {
      num: '01',
      label: 'Hungry',
      headline: 'Customer is hungry & unsure',
      body: 'They tapped your ad at night ready to order, but cannot quickly find a clear menu link.',
      icon: HelpCircle,
      iconAnim: 'smh-ico-gelato',
    },
    {
      num: '02',
      label: 'Social Chaos',
      headline: 'Lost across social posts',
      body: 'Old posts, cropped menu photos, and repeated DMs asking for prices, menu links, and delivery.',
      icon: Search,
      iconAnim: 'smh-ico-eye',
    },
    {
      num: '03',
      label: 'Clear Menu',
      headline: 'Lands on a crisp digital menu',
      body: 'One fast link shows readable dishes, real photographs, and clear EGP pricing immediately.',
      ctaLabel: 'Try the Hero Menu',
      ctaAction: 'hero',
      icon: Sparkles,
      iconAnim: 'smh-ico-browser',
    },
    {
      num: '04',
      label: 'Order Ready',
      headline: 'Selects items & prepares order',
      body: 'Picks quantities, checks the live EGP total, and previews a clean WhatsApp order message.',
      ctaLabel: 'Open Owner Challenge',
      ctaAction: 'challenge',
      icon: ShoppingBag,
      iconAnim: 'smh-ico-wa',
    },
    {
      num: '05',
      label: 'Prep Flow',
      headline: 'Moves smoothly into prep',
      body: 'Clean details reach your team faster — and when you scale, we scope cashier & kitchen screens.',
      ctaLabel: 'Explore Operations Flow',
      ctaAction: 'operations',
      icon: ChefHat,
      iconAnim: 'smh-ico-gear',
    },
  ],
};

const COMPARE_POINTS = {
  ar: {
    beforeTitle: 'قبل: تشتّت ورسائل متكررة',
    afterTitle: 'بعد: تجربة SMH المنظّمة',
    before: [
      'العميل يسأل كل مرة: «فين المنيو؟» و«بكام؟».',
      'بيانات الأصناف والأسعار متبعثرة بين بوستات ورسائل.',
      'صعوبة معرفة السعر النهائي أو التوصيل بسرعة.',
      'اعتماد كامل على الرد اليدوي والكتابة من الصفر.',
    ],
    after: [
      'منيو موبايل مرتّب يفتح من لينك واحد أو QR.',
      'صور حقيقية وأسعار واضحة بالجنيه المصري (ج.م).',
      'سلة تحسب الكميات والإجمالي تلقائياً أمام الزبون.',
      'تجهيز رسالة طلب منظّمة على واتساب (يراجعها الزبون قبل الإرسال).',
    ],
  },
  en: {
    beforeTitle: 'Before: Friction & Repeated DMs',
    afterTitle: 'After: Organized SMH Flow',
    before: [
      'Customers repeatedly ask for the menu and prices.',
      'Dish details stay scattered across posts and chats.',
      'Hard to verify totals or add-ons quickly.',
      'Heavy reliance on manual back-and-forth typing.',
    ],
    after: [
      'Organized mobile menu from one link or QR code.',
      'Clear product photographs and readable EGP prices.',
      'Live cart calculating quantities and totals transparently.',
      'Prepared WhatsApp order summary reviewed by the customer.',
    ],
  },
};

export function SmhProblemFlow({ lang, onOpenChallenge, onOpenHub }: SmhProblemFlowProps) {
  const [viewMode, setViewMode] = useState<ProblemViewMode>('journey');
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const stages = STAGES_BY_LANG[lang];
  const activeStage = stages[activeStageIndex] || stages[0];
  const progressPct = ((activeStageIndex + 1) / stages.length) * 100;
  const PrevIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const NextIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const compare = COMPARE_POINTS[lang];

  const handleStageCta = (action?: JourneyStage['ctaAction']) => {
    if (action === 'hero') {
      document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'operations') {
      document.getElementById('operations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'challenge') {
      onOpenChallenge();
    }
  };

  return (
    <section
      id="problem"
      className="smh-navy-band relative z-10 scroll-mt-16 border-t border-[#D3D3D3]/12 py-16 sm:py-24"
      aria-labelledby="problem-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header + functional switcher */}
        <div className="smh-rv flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#FCD978]">
              {lang === 'ar'
                ? 'رحلة العميل الحقيقية · بدون كلام نظري أو إنفوجرافيك ثابت'
                : 'Interactive Customer Journey · Native UI & Clear Arabic'}
            </p>
            <h2
              id="problem-heading"
              className="mt-2.5 text-balance text-2xl font-extrabold leading-snug text-white sm:text-[2.25rem]"
            >
              {lang === 'ar'
                ? 'من لحظة «أنا جعان»… لحد ما الطلب يدخل مرحلة التجهيز'
                : 'From “I’m hungry” to a structured order ready for prep'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
              {lang === 'ar'
                ? 'امشي مع الزبون في 5 محطات سريعة، أو انتقل لمقارنة «قبل / بعد» وشوف الفرق بنفسك.'
                : 'Step through the 5 moments at your own pace, or switch to the interactive Before / After comparison.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'طريقة العرض' : 'View mode'}
            className="flex flex-wrap gap-1.5 rounded-xl border border-[#D3D3D3]/16 bg-[#020D1E] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'journey'}
              onClick={() => setViewMode('journey')}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-bold transition-colors ${
                viewMode === 'journey'
                  ? 'bg-[#DBA434] text-[#020D1E]'
                  : 'text-[#D3D3D3] hover:bg-white/8 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'رحلة الـ 5 محطات' : '5-Stage Journey'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'compare'}
              onClick={() => setViewMode('compare')}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-bold transition-colors ${
                viewMode === 'compare'
                  ? 'bg-[#DBA434] text-[#020D1E]'
                  : 'text-[#D3D3D3] hover:bg-white/8 hover:text-white'
              }`}
            >
              <MoveHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'مقارنة قبل / بعد' : 'Before / After'}</span>
            </button>
          </div>
        </div>

        {viewMode === 'journey' ? (
          <div className="mt-8 space-y-6">
            {/* Progress Track & Clickable 5 Stage Markers */}
            <div className="rounded-2xl border border-[#D3D3D3]/14 bg-[#020D1E]/90 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#FCD978] tabular-nums">
                  {lang === 'ar'
                    ? `المحطة ${activeStage.num} من 05`
                    : `Stage ${activeStage.num} of 05`}
                </span>
                <span className="text-[#D3D3D3]/75">{activeStage.label}</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="smh-gold-gradient h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {stages.map((stage, idx) => {
                  const Icon = stage.icon;
                  const isActive = idx === activeStageIndex;
                  const isDone = idx < activeStageIndex;
                  return (
                    <button
                      key={stage.num}
                      type="button"
                      onClick={() => setActiveStageIndex(idx)}
                      aria-pressed={isActive}
                      className={`smh-icon-trigger ${stage.iconAnim} flex min-h-[54px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-start transition-colors duration-150 ${
                        isActive
                          ? 'border-[#DBA434] bg-[#DBA434]/20 text-[#FCD978] shadow-[0_8px_20px_-10px_rgba(219,164,52,0.55)]'
                          : isDone
                          ? 'border-[#074C40]/80 bg-[#074C40]/28 text-white hover:border-[#DBA434]/50'
                          : 'border-[#D3D3D3]/14 bg-white/[0.03] text-[#D3D3D3] hover:border-[#DBA434]/45 hover:text-white'
                      }`}
                    >
                      <Icon className="smh-ico h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-[10px] font-bold opacity-75 tabular-nums">
                          {stage.num}
                        </span>
                        <span className="block truncate text-xs font-bold">{stage.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Stage Live Interactive Showcase Panel */}
            <SmhCard className="rounded-2xl border border-[#DBA434]/40 bg-[#041229] p-5 sm:p-8">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                {/* Copy & Controls */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs font-extrabold text-[#FCD978] tabular-nums">
                      <activeStage.icon className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {lang === 'ar' ? `المرحلة ${activeStage.num}` : `Stage ${activeStage.num}`}
                      </span>
                    </p>
                    <h3 className="mt-3 text-balance text-2xl font-extrabold text-white sm:text-[1.85rem]">
                      {activeStage.headline}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#D3D3D3] sm:text-base">
                      {activeStage.body}
                    </p>

                    {activeStage.ctaLabel && (
                      <button
                        type="button"
                        onClick={() => handleStageCta(activeStage.ctaAction)}
                        className="smh-btn-glow smh-btn-primary mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
                      >
                        <span>{activeStage.ctaLabel}</span>
                        {activeStage.ctaAction === 'operations' ? (
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <NextIcon className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Previous / Next Navigation */}
                  <div className="mt-8 flex items-center gap-3 border-t border-[#D3D3D3]/14 pt-5">
                    <button
                      type="button"
                      onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                      disabled={activeStageIndex === 0}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D3D3D3]/20 px-4 text-xs font-bold text-white transition-colors hover:border-[#DBA434] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <PrevIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'السابق' : 'Previous'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStageIndex((i) => Math.min(stages.length - 1, i + 1))
                      }
                      disabled={activeStageIndex === stages.length - 1}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DBA434]/60 bg-[#DBA434]/15 px-4 text-xs font-bold text-[#FCD978] transition-colors hover:bg-[#DBA434]/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
                      <NextIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Authentic Image-Matched Visual Demonstration per Stage (zero AI garbled text!) */}
                <div className="lg:col-span-7">
                  {activeStageIndex === 0 && (
                    <div className="grid items-center gap-4 rounded-2xl border border-[#D3D3D3]/14 bg-[#020D1E] p-5 sm:grid-cols-12">
                      <div className="smh-media-zoom aspect-[4/3] overflow-hidden rounded-xl sm:col-span-6">
                        <img
                          src="/assets/menu/hero.webp"
                          alt={
                            lang === 'ar'
                              ? 'مشويات طازجة على الفحم تمثّل لحظة الجوع والرغبة في الطلب'
                              : 'Fresh charcoal-grilled kofta representing the hungry moment'
                          }
                          className="h-full w-full object-cover object-center"
                          loading="lazy"
                        />
                      </div>
                      <div className="space-y-3 sm:col-span-6">
                        <div className="rounded-xl border border-[#DBA434]/35 bg-[#081C40] p-3.5 text-xs font-bold leading-relaxed text-[#FCD978]">
                          {lang === 'ar'
                            ? '«نفسي أطلب عشاء سريع دلوقتي… بس فين المنيو والأسعار؟»'
                            : '“I want dinner fast right now… where are the menu and prices?”'}
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-[#D3D3D3]">
                          <span className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5">
                            {lang === 'ar' ? 'مشويات؟' : 'Grill?'}
                          </span>
                          <span className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5">
                            {lang === 'ar' ? 'بحري؟' : 'Seafood?'}
                          </span>
                          <span className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5">
                            {lang === 'ar' ? 'كافيه؟' : 'Cafe?'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStageIndex === 1 && (
                    <div className="rounded-2xl border border-rose-400/30 bg-[#020D1E] p-5">
                      <div className="flex items-center gap-2 text-xs font-bold text-rose-300">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {lang === 'ar'
                            ? 'بوستات قديمة وصور منيو مش واضحة بتطوّل وقت القرار'
                            : 'Scattered posts & blurry menu photos slow down decisions'}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/12">
                          <img
                            src="/assets/smh/hero-before.webp"
                            alt={
                              lang === 'ar'
                                ? 'عملاء في حيرة أمام منيو تقليدي غير واضح على الموبايل'
                                : 'Confused customers trying to read a cluttered social media menu'
                            }
                            className="h-full w-full object-cover object-top"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-col justify-center gap-2.5 text-xs">
                          {(lang === 'ar'
                            ? ['«ممكن المنيو لو سمحت؟»', '«الأسعار دي قديمة ولا جديدة؟»', '«فيه توصيل لمنطقتي وبكام؟»']
                            : ['“Can you send the menu?”', '“Are these prices updated?”', '“Do you deliver to my area?”']
                          ).map((q, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-white/12 bg-[#081C40] px-3.5 py-2.5 font-semibold text-[#E6EBF0]"
                            >
                              {q}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStageIndex === 2 && (
                    <div className="rounded-2xl border border-[#DBA434]/40 bg-[#020D1E] p-5">
                      <div className="mb-3 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#FCD978]">
                          {lang === 'ar' ? 'منيو واضح على الموبايل (أسعار تجريبية)' : 'Clear Mobile Menu (Demo Prices)'}
                        </span>
                        <span className="rounded-full bg-[#074C40] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {lang === 'ar' ? 'واضح بالجنيه' : 'Clear EGP'}
                        </span>
                      </div>
                      <div className="grid items-stretch gap-3 sm:grid-cols-12">
                        <div className="overflow-hidden rounded-xl border border-white/12 sm:col-span-5">
                          <img
                            src="/assets/smh/flow-menu-hand.jpg"
                            alt={
                              lang === 'ar'
                                ? 'عميل يتصفح منيو مطعم واضح على الموبايل'
                                : 'Customer browsing a crisp mobile restaurant menu'
                            }
                            className="aspect-[4/3] h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="grid gap-2.5 sm:col-span-7">
                          {[
                            {
                              img: '/assets/menu/kofta.webp',
                              title: lang === 'ar' ? 'كفتة بلدي' : 'Baladi Kofta',
                              price: lang === 'ar' ? '220 ج.م' : '220 EGP',
                            },
                            {
                              img: '/assets/seafood/shrimp.webp',
                              title: lang === 'ar' ? 'جمبري باترفلاي' : 'Garlic Shrimp',
                              price: lang === 'ar' ? '340 ج.م' : '340 EGP',
                            },
                          ].map((item) => (
                            <div
                              key={item.title}
                              className="flex items-center gap-3 overflow-hidden rounded-xl border border-[#D3D3D3]/14 bg-[#081C40] p-2.5"
                            >
                              <img
                                src={item.img}
                                alt={item.title}
                                className="h-16 w-20 shrink-0 rounded-lg object-cover"
                                loading="lazy"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-extrabold text-white">
                                  {item.title}
                                </p>
                                <p className="mt-1 text-xs font-bold text-[#FCD978] tabular-nums">
                                  {item.price}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStageIndex === 3 && (
                    <div className="rounded-2xl border border-[#074C40]/70 bg-[#020D1E] p-5">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#FCD978]">
                        <MessageSquareText className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                        <span>
                          {lang === 'ar'
                            ? 'مراجعة السلة وتجهيز رسالة واتساب (مثال تجريبي)'
                            : 'Cart review & prepared WhatsApp summary (Demo)'}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-12">
                        <div className="space-y-2 rounded-xl border border-white/12 bg-[#081C40] p-4 text-xs sm:col-span-5">
                          <p className="font-bold text-[#FCD978]">
                            {lang === 'ar' ? 'ملخص السلة' : 'Cart Summary'}
                          </p>
                          <div className="flex justify-between text-[#E6EBF0] tabular-nums">
                            <span>{lang === 'ar' ? '1× كفتة بلدي' : '1× Baladi Kofta'}</span>
                            <span>{lang === 'ar' ? '220 ج.م' : '220 EGP'}</span>
                          </div>
                          <div className="flex justify-between text-[#E6EBF0] tabular-nums">
                            <span>{lang === 'ar' ? '1× طحينة بالصنوبر' : '1× Tahina'}</span>
                            <span>{lang === 'ar' ? '50 ج.م' : '50 EGP'}</span>
                          </div>
                          <div className="flex justify-between border-t border-white/12 pt-2 font-extrabold text-[#FCD978] tabular-nums">
                            <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
                            <span>{lang === 'ar' ? '270 ج.م' : '270 EGP'}</span>
                          </div>
                        </div>
                        <div className="whitespace-pre-line rounded-xl border border-[#074C40]/80 bg-[#07362E]/80 p-4 text-xs leading-relaxed text-[#ECFDF5] tabular-nums sm:col-span-7">
                          {lang === 'ar'
                            ? `طلب جديد — مطعمك\n• 1× كفتة بلدي (220 ج.م)\n• 1× طحينة بالصنوبر (50 ج.م)\nالإجمالي التقديري: 270 ج.م\n(العميل يراجع الرسالة قبل الإرسال)`
                            : `New Order — Your Venue\n• 1× Baladi Kofta (220 EGP)\n• 1× Tahina (50 EGP)\nEstimated Total: 270 EGP\n(Reviewed by customer before sending)`}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStageIndex === 4 && (
                    <div className="rounded-2xl border border-[#DBA434]/45 bg-[#020D1E] p-5">
                      <div className="grid items-center gap-4 sm:grid-cols-12">
                        <div className="overflow-hidden rounded-xl border border-[#DBA434]/30 sm:col-span-5">
                          <img
                            src="/assets/smh/flow-calm-owner.jpg"
                            alt={
                              lang === 'ar'
                                ? 'صاحب مطعم هادئ ومبتسم داخل مطعمه المنظّم'
                                : 'Calm smiling restaurant owner inside an organized dining room'
                            }
                            className="aspect-[4/3] h-full w-full object-cover object-[50%_28%]"
                            loading="lazy"
                          />
                        </div>
                        <div className="grid gap-2.5 sm:col-span-7">
                          {[
                            {
                              num: '01',
                              title: lang === 'ar' ? 'المدير بصلاحيات' : 'Manager Roles',
                              desc: lang === 'ar' ? 'إدارة الأصناف والصلاحيات' : 'Menu & staff permissions',
                            },
                            {
                              num: '02',
                              title: lang === 'ar' ? 'الكاشير (POS)' : 'Cashier POS',
                              desc: lang === 'ar' ? 'مراجعة وتأكيد الطلب' : 'Review & confirm queue',
                            },
                            {
                              num: '03',
                              title: lang === 'ar' ? 'شاشة المطبخ (KDS)' : 'Kitchen KDS',
                              desc: lang === 'ar' ? 'تحضير بالترتيب بدون ورق' : 'Ordered prep tickets',
                            },
                          ].map((node) => (
                            <div
                              key={node.num}
                              className="flex items-center justify-between gap-3 rounded-xl border border-[#D3D3D3]/14 bg-[#081C40] px-4 py-2.5"
                            >
                              <div>
                                <p className="text-xs font-extrabold text-white">{node.title}</p>
                                <p className="text-[11px] text-[#D3D3D3]/80">{node.desc}</p>
                              </div>
                              <span className="text-[11px] font-bold text-[#FCD978] tabular-nums">
                                {node.num}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-[11px] text-[#D3D3D3]/75">
                        {lang === 'ar'
                          ? 'توضيح: شاشات العمليات تصوّر تفصيلي يُبنى حسب احتياج مكانك، وليس برنامجاً مفعّلاً مسبقاً.'
                          : 'Note: operations screens are a custom-scoped concept, not a live pre-connected backend.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </SmhCard>
          </div>
        ) : (
          /* Interactive Before / After Comparison */
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-rose-400/30 bg-[#020D1E] p-5">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-rose-300">
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{compare.beforeTitle}</span>
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D3D3D3]">
                  {compare.before.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#DBA434]/45 bg-[#020D1E] p-5">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#FCD978]">
                  <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                  <span>{compare.afterTitle}</span>
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-white">
                  {compare.after.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#DBA434]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DBA434]/40 bg-[#020D1E] p-5 text-white sm:p-7">
              <div className="mx-auto max-w-4xl">
                <BeforeAfterSlider
                  lang={lang}
                  beforeLabel={
                    lang === 'ar'
                      ? 'قبل: صور منيو غير واضحة وأسئلة متكررة'
                      : 'Before: Blurry menu photos and repetitive questions'
                  }
                  afterLabel={
                    lang === 'ar'
                      ? 'بعد: تجربة SMH منظّمة وطلب جاهز لواتساب'
                      : 'After: Clean SMH mobile ordering prepared for WhatsApp'
                  }
                  hint={
                    lang === 'ar'
                      ? 'اسحب الشريط يمين وشمال عشان تشوف الفرق بنفسك'
                      : 'Drag left or right to compare the customer flow'
                  }
                  ariaLabel={
                    lang === 'ar'
                      ? 'مقارنة تجربة العميل قبل وبعد SMH'
                      : 'Compare customer ordering experience before and after SMH'
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Interactive Challenge & 6-Demo Hub Banner */}
        <SmhCard className="smh-rv mt-10 rounded-2xl border border-[#DBA434]/45 bg-[#020D1E] p-6 text-white sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h3 className="text-balance text-lg font-extrabold text-[#FCD978] sm:text-xl">
                {lang === 'ar'
                  ? 'جرّب التحدي التفاعلي الكامل باسم مطعمك'
                  : 'Try the Full Interactive Challenge with Your Brand Name'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]">
                {lang === 'ar'
                  ? 'اكتب اسم مكانك، غيّر الألوان أو سعر صنف، وجرّب الـ 6 نماذج قبل ما تقرر تشترك.'
                  : 'Type your venue name, adjust colors or a sample price, and explore all 6 live demos free.'}
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={onOpenChallenge}
                className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'ar' ? 'ابدأ التحدي باسم محلك' : 'Start Owner Challenge'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenHub}
                className="smh-btn-glow inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#D3D3D3]/25 bg-white/6 px-5 text-xs font-semibold text-white transition-colors hover:border-[#FCD978]/70 hover:bg-white/12"
              >
                <LayoutGrid className="h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                <span>{lang === 'ar' ? 'افتح لوحة الـ 6 نماذج' : 'Browse All 6 Live Demos'}</span>
              </button>
            </div>
          </div>
        </SmhCard>
      </div>
    </section>
  );
}
