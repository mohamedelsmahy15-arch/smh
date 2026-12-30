import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUpLeft,
  ArrowUpRight,
  Beef,
  Check,
  Coffee,
  Drumstick,
  Fish,
  Flame,
  IceCreamCone,
  ImagePlus,
  Layers,
  MessageCircle,
  Monitor,
  Pizza,
  Sandwich,
  ShieldCheck,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  MAX_MULTI_SPECIALTIES,
  VENUE_MODES,
  getDemoCategoryMeta,
  getSpecialtiesForVenueMode,
  toggleSpecialtySelection,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import { buildPreviewUrl, buildSmhWhatsAppUrl, type SmhLang } from '../../utils/smhSite';
import { savePreviewLogoData } from '../../utils/smhComboBuilder';
import {
  analyzeLogoDataUrl,
  getLogoContainerStyle,
  savePreviewLogoPalette,
  type LogoPalette,
} from '../../utils/smhLogoTheme';
import { SmhLivePhonePreview } from './SmhLivePhonePreview';

import { DEFAULT_HERO_SPECIALTY } from '../../data/smhDemoMenuData';

interface SmhHeroSectionProps {
  lang: SmhLang;
  venueMode: VenueMode;
  selectedCategories: HeroDemoCategoryKey[];
  brandName: string;
  logoDataUrl: string | null;
  logoPalette: LogoPalette | null;
  onVenueModeChange: (mode: VenueMode) => void;
  onSelectedCategoriesChange: (categories: HeroDemoCategoryKey[]) => void;
  onBrandNameChange: (name: string) => void;
  onLogoDataUrlChange: (url: string | null) => void;
  onLogoPaletteChange: (palette: LogoPalette | null) => void;
  onNavigatePreview: (url: string) => void;
}

const SPECIALTY_ICONS: Record<HeroDemoCategoryKey, typeof UtensilsCrossed> = {
  waqid: Flame,
  burger: Beef,
  crepe: Sandwich,
  pizza: Pizza,
  crispy: Drumstick,
  seafood: Fish,
  cafe: Coffee,
  gelato: IceCreamCone,
};

const VENUE_ICONS: Record<VenueMode, typeof Store> = {
  restaurant: UtensilsCrossed,
  cafe: Coffee,
  both: Layers,
};

const MAX_LOGO_BYTES = 4 * 1024 * 1024;

const HERO_COPY = {
  ar: {
    kicker: 'الإسكندرية · كل مناطقها — سموحة · كفر عبده · لوران · ميامي',
    title: 'إعلانك جاب الزبون… خلّيه يطلب.',
    subtitle:
      'شغلك يستاهل يتشاف صح — منيو باسم مطعمك وصور تفتح النفس، يوصلّك العميل ويطلب في ثواني.',
    venueLabel: '١ · نوع مكانك',
    specialtyLabel: '٢ · الأقسام والتخصصات',
    specialtyHint: `اختار لحد ${MAX_MULTI_SPECIALTIES} — أو بدّل بضغطة`,
    limitWarning: `اخترت الحد الأقصى (${MAX_MULTI_SPECIALTIES} أقسام) — اضغط على أي قسم مختار لإزالته أو استبداله.`,
    minWarning: (label: string) =>
      `«${label}» هو القسم المعروض حالياً — اضغط على أي تخصص تاني عشان تبدّله أو تضيفه معاه (حتى ${MAX_MULTI_SPECIALTIES} أقسام).`,
    swipeHint: 'اسحب للباقي',
    inputLabel: 'اكتب اسم مطعمك',
    inputPlaceholder: 'اكتب اسم مطعمك أو كافيهك…',
    uploadLogoBtn: 'ارفع اللوجو (اختياري)',
    changeLogoBtn: 'تغيير اللوجو',
    removeLogoLabel: 'إزالة اللوجو',
    logoTooBig: 'من فضلك اختار صورة أصغر من 4 ميجا.',
    logoBadType: 'ارفع صورة بصيغة PNG أو JPG أو WebP أو SVG.',
    logoPrivacyHint: 'اللوجو يظهر داخل المعاينة على جهازك فقط — لا يتم رفعه لأي سيرفر.',
    liveSyncHintDesktop: 'أي اسم أو لوجو تضيفه يتطبّق فوراً داخل شاشة الآيفون',
    liveSyncHintMobile: 'يتحدّث فوراً تحت',
    liveSyncJumpBtn: 'شوفه في الآيفون',
    submitBtn: 'افتح الموقع الكامل للبراند',
    submitSubHint: '«تطبيق الطلب السريع» فيه المنيو الكامل بالبحث + صفحة العروض + السلة وواتساب في شاشة واحدة',
    journeyLink: 'شوف رحلة الطلب',
    trustLine: 'معاينة مجانية بدون التزام · مراجعة يدوية للوجو وصفحتك · التنفيذ حسب احتياج مكانك',
    phoneStageBadge: 'جرّب: المنيو الكامل أو صفحة العروض',
    quickReviewLabel: 'عايز رأي سريع قبل ما تقرر؟ ابعت اللوجو ولينك صفحتك',
    quickReviewAction: 'واتساب 01024235205',
    otherBizLink: 'نشاطك مش مطعم؟ (عيادة، متجر، خدمات)',
    opsTitle: 'مطعمك أكبر من واتساب؟',
    opsDesc:
      'نظام ينظّم فريقك: المدير يتحكم في الأسعار والإلغاءات، الكاشير يستلم الطلب جاهز، والمطبخ ينفّذ بدون ورق ولا لخبطة.',
    opsCta: 'شوف شرح النظام',
    jumpPrefix: 'شوف شكل',
    jumpDefault: 'مطعمك',
    jumpSuffix: 'في الآيفون',
  },
  en: {
    kicker: 'All of Alexandria · Smouha · Kafr Abdou · Louran · Miami',
    title: 'Your ad brought the customer… let them order.',
    subtitle:
      'Your work deserves to be seen properly — a vivid menu with your brand name so customers reach you and order in seconds.',
    venueLabel: '1 · Venue type',
    specialtyLabel: '2 · Sections & specialties',
    specialtyHint: `Pick up to ${MAX_MULTI_SPECIALTIES} · tap another to swap`,
    limitWarning: `Maximum reached (${MAX_MULTI_SPECIALTIES} sections) — tap any active chip to remove or swap.`,
    minWarning: (label: string) =>
      `"${label}" is currently previewed — tap any other section to switch or add alongside it (up to ${MAX_MULTI_SPECIALTIES}).`,
    swipeHint: 'Swipe for more',
    inputLabel: 'Type your restaurant name',
    inputPlaceholder: 'Type your venue name…',
    uploadLogoBtn: 'Upload logo (optional)',
    changeLogoBtn: 'Change logo',
    removeLogoLabel: 'Remove logo',
    logoTooBig: 'Please pick an image smaller than 4 MB.',
    logoBadType: 'Please upload a PNG, JPG, WebP, or SVG image.',
    logoPrivacyHint: 'Your logo stays locally in this browser preview — never uploaded.',
    liveSyncHintDesktop: 'Every name or logo you enter updates live inside the iPhone',
    liveSyncHintMobile: 'Name & logo update live in the iPhone below',
    liveSyncJumpBtn: 'See it in the iPhone',
    submitBtn: 'Open Full Brand Site',
    submitSubHint: 'Quick Ordering App packs Full Menu + Search + Offers Page + Cart & WhatsApp in one screen',
    journeyLink: 'See the order journey',
    trustLine: 'Free preview with zero commitment · Manual logo & page review · Scoped to your venue',
    phoneStageBadge: 'Try both: Full Menu or Offers Page',
    quickReviewLabel: 'Want honest feedback first? Send your logo & Facebook link',
    quickReviewAction: 'WhatsApp 01024235205',
    otherBizLink: 'Not a restaurant? (clinic, retail, services)',
    opsTitle: 'Outgrowing manual WhatsApp orders?',
    opsDesc:
      'Keep your team aligned: manager controls prices & cancellations, cashier receives structured tickets, kitchen cooks without paper chaos.',
    opsCta: 'See how it works',
    jumpPrefix: 'Preview',
    jumpDefault: 'your menu',
    jumpSuffix: 'in the iPhone',
  },
} as const;

export function SmhHeroSection({
  lang,
  venueMode,
  selectedCategories,
  brandName,
  logoDataUrl,
  logoPalette,
  onVenueModeChange,
  onSelectedCategoriesChange,
  onBrandNameChange,
  onLogoDataUrlChange,
  onLogoPaletteChange,
  onNavigatePreview,
}: SmhHeroSectionProps) {
  const [limitNotice, setLimitNotice] = useState(false);
  const [minNoticeLabel, setMinNoticeLabel] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isPhoneVisible, setIsPhoneVisible] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneContainerRef = useRef<HTMLDivElement | null>(null);

  const t = HERO_COPY[lang];
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const specialtyOptions = getSpecialtiesForVenueMode(venueMode);
  const primaryMeta = getDemoCategoryMeta(selectedCategories[0] || DEFAULT_HERO_SPECIALTY);
  const activeVenueMeta = VENUE_MODES.find((m) => m.key === venueMode) || VENUE_MODES[0];

  const quickReviewUrl = buildSmhWhatsAppUrl(
    lang === 'ar'
      ? 'أهلاً SMH، حابب أبعت اللوجو ولينك صفحة فيسبوك لمراجعة يدوية مجانية.'
      : 'Hello SMH, I would like to send my logo and Facebook page link for a free manual review.'
  );

  useEffect(() => {
    const el = phoneContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsPhoneVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleVenueModeChange = (nextMode: VenueMode) => {
    onVenueModeChange(nextMode);
    setHasInteracted(true);
    setLimitNotice(false);
    setMinNoticeLabel(null);
    const allowedKeys = new Set(getSpecialtiesForVenueMode(nextMode).map((s) => s.key));
    const filtered = selectedCategories.filter((key) => allowedKeys.has(key));
    if (filtered.length > 0) {
      onSelectedCategoriesChange(filtered);
    } else {
      const firstFallback = getSpecialtiesForVenueMode(nextMode)[0];
      onSelectedCategoriesChange([firstFallback.key]);
    }
  };

  const handleSpecialtyToggle = (key: HeroDemoCategoryKey) => {
    setHasInteracted(true);
    const { next, hitLimit, hitMin } = toggleSpecialtySelection(
      selectedCategories,
      key,
      MAX_MULTI_SPECIALTIES
    );
    onSelectedCategoriesChange(next);
    setLimitNotice(hitLimit);
    if (hitMin) {
      const meta = getDemoCategoryMeta(key);
      setMinNoticeLabel(meta.label[lang]);
    } else {
      setMinNoticeLabel(null);
    }
  };

  const handleBrandChange = (value: string) => {
    onBrandNameChange(value);
    if (value.trim().length > 0) setHasInteracted(true);
  };

  const handleLogoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setLogoError(t.logoBadType);
      e.target.value = '';
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(t.logoTooBig);
      e.target.value = '';
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        onLogoDataUrlChange(dataUrl);
        setHasInteracted(true);
        analyzeLogoDataUrl(dataUrl).then((palette) => {
          onLogoPaletteChange(palette);
          savePreviewLogoPalette(palette, brandName.trim() || null);
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearLogo = () => {
    onLogoDataUrlChange(null);
    onLogoPaletteChange(null);
    savePreviewLogoPalette(null);
    setLogoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleJumpToPhone = () => {
    phoneContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleOpenModePreview = (mode: 'full' | 'campaign', appTab?: 'menu' | 'offers') => {
    const cleanBrand = brandName.trim() || null;
    savePreviewLogoData(logoDataUrl, cleanBrand);
    savePreviewLogoPalette(logoPalette, cleanBrand);
    onNavigatePreview(
      buildPreviewUrl({
        sample: primaryMeta.previewSample,
        specialties: selectedCategories,
        venue: venueMode,
        tier: 'smart',
        challenge: mode === 'full',
        mode,
        appTab: mode === 'campaign' ? appTab : undefined,
        brand: brandName.trim() || undefined,
      })
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleOpenModePreview('full');
  };

  // Controlled Coastal Scrim: keeps headline & form razor-sharp while softening
  // Stanley Bridge behind the iPhone so the device & gold summary badge take focus.
  const scrimGradient =
    lang === 'ar'
      ? 'linear-gradient(270deg, rgba(2, 13, 30, 0.94) 0%, rgba(2, 13, 30, 0.87) 44%, rgba(6, 22, 52, 0.48) 68%, rgba(2, 13, 30, 0.56) 100%)'
      : 'linear-gradient(90deg, rgba(2, 13, 30, 0.94) 0%, rgba(2, 13, 30, 0.87) 44%, rgba(6, 22, 52, 0.48) 68%, rgba(2, 13, 30, 0.56) 100%)';

  const jumpLabelBrand = brandName.trim() || t.jumpDefault;

  return (
    <section
      id="hero"
      className="relative scroll-mt-16 overflow-x-clip bg-[#020D1E] pb-10 pt-4 sm:pb-14 sm:pt-8 md:pb-16 md:pt-10 lg:pb-14 lg:pt-9 xl:pb-16 xl:pt-11"
    >
      {/* Signature Stanley Bridge aerial backdrop (controlled contrast & calm luminance) */}
      <img
        src="/assets/smh/stanley-aerial.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.76] brightness-[0.95] contrast-[1.03] saturate-[0.94]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: scrimGradient }}
      />
      {/* Extra top/bottom calm fade for mobile readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020D1E]/65 via-transparent to-[#020D1E]/75 lg:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/65 to-transparent" />
      <div className="smh-gold-gradient pointer-events-none absolute inset-x-0 bottom-0 h-[3px]" />

      <div className="relative mx-auto grid max-w-6xl items-start gap-6 px-4 sm:gap-7 sm:px-6 md:gap-8 lg:grid-cols-12 lg:items-center lg:gap-7 lg:px-8 xl:gap-10">
        {/* Primary Column: Headline + Compact Multi-Select Control Panel */}
        <div className="flex min-w-0 flex-col justify-center md:mx-auto md:w-full md:max-w-2xl lg:col-span-7 lg:mx-0 lg:max-w-none">
          <p className="inline-flex self-start rounded-full border border-[#DBA434]/20 bg-[#020D1E]/72 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#FCD978] backdrop-blur-sm sm:px-3 sm:py-1 sm:text-xs">
            {t.kicker}
          </p>

          <h1
            className={`mt-2 text-balance text-[1.6rem] font-extrabold leading-[1.22] text-white [text-shadow:0_2px_20px_rgba(2,13,30,0.9)] sm:mt-3 sm:text-[2.4rem] sm:leading-[1.18] lg:text-[2.45rem] xl:text-[2.65rem] ${
              lang === 'en' ? 'smh-font-en-display tracking-tight' : ''
            }`}
          >
            {t.title}
          </h1>

          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#F2F5F8] [text-shadow:0_1px_14px_rgba(2,13,30,0.92)] sm:mt-3 sm:text-[0.98rem] xl:text-[1rem]">
            {t.subtitle}
          </p>

          {/* Compact Deep Midnight Navy Glass Control Panel */}
          <form
            onSubmit={handleSubmit}
            className="mt-3.5 min-w-0 rounded-2xl border border-[#DBA434]/45 bg-[#041229]/90 p-3.5 text-white shadow-[0_26px_64px_-16px_rgba(2,13,30,0.85)] backdrop-blur-xl sm:mt-5 sm:p-5 lg:p-4 xl:p-5"
          >
            {/* Level 1: Primary Venue Type */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-[#FCD978] sm:text-xs">{t.venueLabel}</p>
              <a
                href="#problem"
                className="text-[11px] font-semibold text-[#D3D3D3] underline decoration-[#DBA434]/80 underline-offset-4 transition-colors hover:text-[#FCD978]"
              >
                {t.journeyLink}
              </a>
            </div>

            <div
              className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2"
              role="radiogroup"
              aria-label={t.venueLabel}
            >
              {VENUE_MODES.map((mode) => {
                const isActive = mode.key === venueMode;
                const Icon = VENUE_ICONS[mode.key];
                return (
                  <button
                    key={mode.key}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => handleVenueModeChange(mode.key)}
                    data-testid={`venue-mode-${mode.key}`}
                    className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11.5px] font-extrabold transition-all sm:min-h-[46px] sm:gap-1.5 sm:px-2.5 sm:text-[13px] ${
                      isActive
                        ? 'border-[#DBA434] bg-[#DBA434] text-[#020D1E] shadow-[0_10px_22px_-10px_rgba(219,164,52,0.75)]'
                        : 'border-[#D3D3D3]/18 bg-[#081C40]/75 text-[#E6EBF0] hover:border-[#DBA434]/65 hover:bg-[#0B2656]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {mode.key === 'both' && lang === 'ar' ? (
                      <>
                        <span className="whitespace-nowrap sm:hidden">الاتنين</span>
                        <span className="hidden whitespace-nowrap sm:inline">الاتنين مع بعض</span>
                      </>
                    ) : (
                      <span className="whitespace-nowrap">{mode.label[lang]}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-1.5 text-[10.5px] font-semibold text-[#FCD978]/90 sm:text-[11px]">
              {activeVenueMeta.microDesc[lang]}
            </p>

            {/* Level 2: Multi-Select Specialties (up to 3 sections!) */}
            <div className="mt-2.5 sm:mt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-2">
                  <p className="text-[11px] font-bold text-[#D3D3D3]">{t.specialtyLabel}</p>
                  <span
                    className="rounded-md bg-[#DBA434]/18 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums text-[#FCD978]"
                    data-testid="selected-count-badge"
                  >
                    {selectedCategories.length}/{MAX_MULTI_SPECIALTIES}
                  </span>
                  <span className="hidden text-[10px] text-[#D3D3D3]/75 sm:inline">
                    {t.specialtyHint}
                  </span>
                </div>
                {specialtyOptions.length > 2 && (
                  <span className="text-[10px] font-medium text-[#D3D3D3]/70 sm:hidden">
                    {t.swipeHint} ←
                  </span>
                )}
              </div>

              <div className="smh-no-scrollbar mt-1.5 flex w-full max-w-full gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-2 sm:overflow-visible sm:pb-0">
                {specialtyOptions.map((opt) => {
                  const isActive = selectedCategories.includes(opt.key);
                  const Icon = SPECIALTY_ICONS[opt.key];
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSpecialtyToggle(opt.key)}
                      aria-pressed={isActive}
                      data-testid={`specialty-${opt.key}`}
                      className={`smh-icon-trigger ${opt.iconClass} relative flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-center text-[11.5px] font-bold transition-all sm:min-h-[42px] sm:shrink sm:px-2.5 sm:text-xs ${
                        isActive
                          ? 'border-[#DBA434] bg-[#DBA434]/22 text-[#FCD978] shadow-[0_8px_18px_-10px_rgba(219,164,52,0.55)]'
                          : 'border-[#D3D3D3]/16 bg-[#020D1E]/75 text-[#E6EBF0] hover:border-[#DBA434]/60 hover:bg-[#081C40]'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#DBA434] text-[#020D1E]"
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                      <Icon
                        className={`smh-ico h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#FCD978]' : 'text-[#D3D3D3]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap">{opt.label[lang]}</span>
                    </button>
                  );
                })}
              </div>

              {limitNotice && (
                <p
                  className="mt-1.5 text-[10.5px] font-semibold text-[#FCD978]"
                  data-testid="specialty-limit-notice"
                >
                  {t.limitWarning}
                </p>
              )}
              {minNoticeLabel && !limitNotice && (
                <p
                  className="mt-1.5 rounded-lg border border-[#DBA434]/30 bg-[#DBA434]/10 px-2.5 py-1.5 text-[10.5px] font-semibold leading-relaxed text-[#FCD978]"
                  data-testid="specialty-min-notice"
                >
                  {t.minWarning(minNoticeLabel)}
                </p>
              )}
            </div>

            {/* Identity Row: Brand Name + Always-Visible Logo Upload Button */}
            <div className="mt-3 space-y-2 sm:mt-3.5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="smh-hero-brand" className="sr-only">
                  {t.inputLabel}
                </label>
                <div className="relative min-w-0 flex-1">
                  <Store
                    className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#FCD978]/80 start-3.5"
                    aria-hidden="true"
                  />
                  <input
                    id="smh-hero-brand"
                    type="text"
                    maxLength={48}
                    value={brandName}
                    onChange={(e) => handleBrandChange(e.target.value)}
                    placeholder={t.inputPlaceholder}
                    className="h-11.5 w-full min-w-0 rounded-xl border border-[#D3D3D3]/22 bg-[#020D1E]/92 ps-10 pe-3.5 text-sm font-semibold text-white placeholder-[#D3D3D3]/50 transition-colors focus:border-[#DBA434] focus:outline-none focus:ring-2 focus:ring-[#DBA434]/25 sm:h-12"
                  />
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoSelect}
                  className="sr-only"
                  id="smh-hero-logo-input"
                  data-testid="hero-logo-input"
                />

                {logoDataUrl ? (
                  <div className="flex h-11 shrink-0 items-center justify-between gap-2 rounded-xl border border-[#DBA434]/70 bg-[#020D1E]/90 px-2.5 sm:h-12">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex cursor-pointer items-center gap-2"
                    >
                      <span
                        className={`flex h-7 min-w-[1.75rem] max-w-[2.5rem] items-center justify-center overflow-hidden rounded-lg border ${getLogoContainerStyle(logoPalette?.logoSurface).paddingClass}`}
                        style={{
                          backgroundColor: getLogoContainerStyle(logoPalette?.logoSurface).backgroundColor,
                          borderColor: getLogoContainerStyle(logoPalette?.logoSurface).borderColor,
                        }}
                      >
                        <img
                          src={logoDataUrl}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span className="text-[11px] font-bold text-[#FCD978]">
                        {t.changeLogoBtn}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearLogo}
                      aria-label={t.removeLogoLabel}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#D3D3D3] transition-colors hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="hero-logo-btn"
                    title={t.logoPrivacyHint}
                    className="inline-flex h-11.5 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#DBA434]/65 bg-[#020D1E]/80 px-3.5 text-xs font-bold text-[#FCD978] transition-colors hover:border-[#FCD978] hover:bg-[#081C40] sm:h-12 sm:w-auto"
                  >
                    <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{t.uploadLogoBtn}</span>
                  </button>
                )}
              </div>

              {logoPalette && (
                <div
                  data-testid="hero-logo-palette-chip"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold text-white"
                  style={{
                    borderColor: `${logoPalette.accent}66`,
                    backgroundColor: `${logoPalette.accent}1a`,
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border border-white/40 shadow-sm"
                      style={{ backgroundColor: logoPalette.accent }}
                    />
                    <span>
                      {lang === 'ar'
                        ? `تم سحب ألوان اللوجو · ${logoPalette.colorNameAr}`
                        : `Logo colors matched · ${logoPalette.colorNameEn}`}
                    </span>
                  </span>
                  <span className="text-[10.5px] font-bold text-[#E6EBF0]/85">
                    {lang === 'ar' ? 'يطبق تلقائياً في المعاينة' : 'Applied automatically'}
                  </span>
                </div>
              )}

              {logoError && (
                <p className="text-[11px] font-semibold text-rose-300">{logoError}</p>
              )}

              {/* Clear Live-Sync Link between Form and iPhone */}
              <div
                className="flex items-center justify-between gap-2 rounded-xl border border-[#DBA434]/25 bg-[#020D1E]/55 px-3 py-1.5 text-[11px] font-semibold text-[#E6EBF0]"
                data-testid="hero-live-sync-cue"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      brandName.trim() || logoDataUrl
                        ? 'bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.85)]'
                        : 'bg-[#FCD978]'
                    }`}
                  />
                  <span className="hidden truncate sm:inline">{t.liveSyncHintDesktop}</span>
                  <span className="truncate sm:hidden">{t.liveSyncHintMobile}</span>
                </span>

                <button
                  type="button"
                  onClick={handleJumpToPhone}
                  data-testid="inline-jump-to-phone"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg bg-[#DBA434]/18 px-2.5 py-1 text-[10.5px] font-extrabold text-[#FCD978] transition-colors hover:bg-[#DBA434]/30 lg:hidden"
                >
                  <span>{t.liveSyncJumpBtn}</span>
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {/* Primary CTA row */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <button
                  type="submit"
                  className="smh-btn-glow smh-btn-primary inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E] sm:h-12"
                >
                  <span>{t.submitBtn}</span>
                  <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenModePreview('campaign', 'menu')}
                  data-testid="hero-open-campaign-full-btn"
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DBA434]/55 bg-[#081C40]/85 px-4 text-xs font-extrabold text-[#FCD978] transition-colors hover:border-[#FCD978] hover:bg-[#DBA434] hover:text-[#020D1E] sm:h-12"
                >
                  <span>{lang === 'ar' ? 'افتح تطبيق الطلب السريع' : 'Open Quick Ordering App'}</span>
                  <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[11px] font-medium text-[#D3D3D3]/85">
                {t.submitSubHint}
              </p>
            </div>
          </form>

          {/* Honest, Promise-Safe Risk-Reversal Trust Line */}
          <div
            className="mt-2.5 flex items-center gap-2 rounded-lg bg-[#020D1E]/68 px-3 py-1.5 text-[11px] font-semibold text-[#E6EBF0] backdrop-blur-sm"
            data-testid="hero-trust-strip"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#DBA434]" aria-hidden="true" />
            <span>{t.trustLine}</span>
          </div>
        </div>

        {/* Secondary Column: Realistic Interactive iPhone Preview (balanced across tablet & desktop) */}
        <div
          ref={phoneContainerRef}
          id="smh-live-phone"
          className="min-w-0 scroll-mt-20 md:mx-auto md:w-full md:max-w-[348px] lg:col-span-5 lg:max-w-none"
        >
          <div className="mb-2.5 flex justify-center" data-testid="phone-stage-badge">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#DBA434]/45 bg-[#020D1E]/85 px-3 py-1 text-[11px] font-bold text-[#FCD978] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4ADE80]"
              />
              <span className="truncate">{t.phoneStageBadge}</span>
            </span>
          </div>

          <SmhLivePhonePreview
            lang={lang}
            venueMode={venueMode}
            selectedCategories={selectedCategories}
            brandName={brandName}
            logoUrl={logoDataUrl}
            logoPalette={logoPalette}
            onUploadLogoClick={() => fileInputRef.current?.click()}
            onOpenFullPreview={handleOpenModePreview}
          />
        </div>
      </div>

      {/* Secondary Safety-Net Support Dock (placed BELOW the iPhone so it never interrupts the live demo!) */}
      <div
        className="relative mx-auto mt-7 max-w-6xl px-4 sm:mt-8 sm:px-6 md:max-w-2xl lg:mt-9 lg:max-w-6xl lg:px-8"
        data-testid="hero-support-dock"
      >
        <div className="grid gap-3 lg:grid-cols-12">
          {/* Quick review + non-restaurant safety net */}
          <div className="flex flex-col justify-center gap-2 rounded-2xl border border-white/12 bg-[#020D1E]/86 px-4 py-3 text-[12px] text-[#E6EBF0] backdrop-blur-md lg:col-span-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium">{t.quickReviewLabel}:</span>
              <a
                href={quickReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-[#4ADE80] underline underline-offset-4 transition-colors hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">{t.quickReviewAction}</span>
              </a>
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-[#D3D3D3]">
              <a
                href="#contact"
                className="font-bold text-[#FCD978] underline decoration-[#DBA434]/60 underline-offset-4 transition-colors hover:text-white"
              >
                {t.otherBizLink}
              </a>
            </div>
          </div>

          {/* Plain-language Owner-Benefit Operations Card */}
          <a
            href="#operations"
            data-testid="hero-operations-link"
            className="group flex flex-col justify-between gap-2 rounded-2xl border border-[#DBA434]/35 bg-[#04142E]/88 px-4 py-3 text-[#E6EBF0] backdrop-blur-md transition-colors hover:border-[#DBA434] hover:bg-[#081C40]/94 sm:flex-row sm:items-center lg:col-span-6"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[12.5px] font-extrabold text-[#FCD978]">
                <Monitor className="h-4 w-4 shrink-0 text-[#DBA434]" aria-hidden="true" />
                <span>{t.opsTitle}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#D3D3D3]/90">{t.opsDesc}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-[#DBA434]/18 px-3 py-1.5 text-[11px] font-extrabold text-[#FCD978] transition-colors group-hover:bg-[#DBA434] group-hover:text-[#020D1E] sm:self-center">
              <span>{t.opsCta}</span>
              <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>

      {/* Smart Mobile Floating Jump Button (appears once user interacts and phone is off-screen) */}
      {hasInteracted && !isPhoneVisible && (
        <button
          type="button"
          onClick={handleJumpToPhone}
          data-testid="mobile-jump-to-phone"
          className="fixed bottom-4 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#FCD978]/70 bg-[#020D1E]/95 px-4 py-2.5 text-xs font-extrabold text-[#FCD978] shadow-[0_18px_40px_-8px_rgba(2,13,30,0.95)] backdrop-blur-md transition-transform active:scale-95 lg:hidden"
        >
          <ArrowDown className="h-4 w-4 animate-bounce text-[#DBA434]" aria-hidden="true" />
          <span>
            {t.jumpPrefix} «{jumpLabelBrand.slice(0, 18)}» {t.jumpSuffix}
          </span>
        </button>
      )}
    </section>
  );
}
