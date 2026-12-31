import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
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
  SlidersHorizontal,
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
const MOBILE_FAB_STORAGE_KEY = 'smh_mobile_fab_pos_v2';
const FAB_SIZE = 46;
const FAB_MARGIN = 6;

function clampFabPos(x: number, y: number): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 8, y: 126 };
  const maxX = Math.max(FAB_MARGIN, window.innerWidth - FAB_SIZE - FAB_MARGIN);
  const maxY = Math.max(FAB_MARGIN + 56, window.innerHeight - FAB_SIZE - 24);
  return {
    x: Math.min(Math.max(x, FAB_MARGIN), maxX),
    y: Math.min(Math.max(y, FAB_MARGIN + 56), maxY),
  };
}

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
  const [isPhoneVisible, setIsPhoneVisible] = useState(true);
  const [mobileCustomizeOpen, setMobileCustomizeOpen] = useState(false);
  const [phonePageMode, setPhonePageMode] = useState<'full' | 'campaign'>('full');
  const [phoneTheme, setPhoneTheme] = useState<'dark' | 'light'>('dark');

  // Draggable Messenger-style floating customize bubble (mobile only)
  const [fabPos, setFabPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingFab, setIsDraggingFab] = useState(false);
  const fabDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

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

  useEffect(() => {
    if (!mobileCustomizeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileCustomizeOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileCustomizeOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(MOBILE_FAB_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          setFabPos(clampFabPos(parsed.x, parsed.y));
          return;
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
    setFabPos(clampFabPos(6, 126));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      setFabPos((prev) => (prev ? clampFabPos(prev.x, prev.y) : prev));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleFabPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const curX = fabPos ? fabPos.x : rect.left;
    const curY = fabPos ? fabPos.y : rect.top;
    fabDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: curX,
      origY: curY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleFabPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = fabDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) >= 6) {
      drag.moved = true;
      setIsDraggingFab(true);
    }
    if (drag.moved) {
      setFabPos(clampFabPos(drag.origX + dx, drag.origY + dy));
    }
  };

  const handleFabPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = fabDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    fabDragRef.current = null;
    setIsDraggingFab(false);
    if (!drag.moved) {
      setMobileCustomizeOpen((prev) => !prev);
      return;
    }
    const finalPos = clampFabPos(
      drag.origX + (e.clientX - drag.startX),
      drag.origY + (e.clientY - drag.startY)
    );
    setFabPos(finalPos);
    try {
      window.localStorage.setItem(MOBILE_FAB_STORAGE_KEY, JSON.stringify(finalPos));
    } catch {
      // ignore storage errors
    }
  };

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
    let initialLightTheme: string | undefined;
    if (mode === 'full' && phoneTheme === 'light') {
      const pKey = selectedCategories[0];
      if (primaryMeta.previewSample === 'seafood' || pKey === 'seafood') {
        initialLightTheme = 'alex-sea';
      } else if (primaryMeta.previewSample === 'cafe' || pKey === 'cafe' || pKey === 'gelato') {
        initialLightTheme = 'light-cafe';
      } else {
        initialLightTheme = 'minimal-clean';
      }
    }
    onNavigatePreview(
      buildPreviewUrl({
        sample: primaryMeta.previewSample,
        specialties: selectedCategories,
        venue: venueMode,
        tier: 'smart',
        theme: initialLightTheme,
        challenge: mode === 'full',
        mode,
        appTab: mode === 'campaign' ? appTab : undefined,
        appearance: phoneTheme,
        brand: brandName.trim() || undefined,
      })
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleOpenModePreview('full');
  };

  const scrimGradient =
    lang === 'ar'
      ? 'linear-gradient(270deg, rgba(2, 13, 30, 0.94) 0%, rgba(2, 13, 30, 0.87) 44%, rgba(6, 22, 52, 0.48) 68%, rgba(2, 13, 30, 0.56) 100%)'
      : 'linear-gradient(90deg, rgba(2, 13, 30, 0.94) 0%, rgba(2, 13, 30, 0.87) 44%, rgba(6, 22, 52, 0.48) 68%, rgba(2, 13, 30, 0.56) 100%)';

  const jumpLabelBrand = brandName.trim() || t.jumpDefault;

  const renderCustomizeFields = (idPrefix: 'desk' | 'mob') => (
    <div className="space-y-3.5">
      {/* 1. Venue Type */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#FCD978]">{t.venueLabel}</p>
          <span className="truncate text-[10.5px] font-medium text-[#D3D3D3]/80">
            {activeVenueMeta.microDesc[lang]}
          </span>
        </div>
        <div
          className="grid grid-cols-3 gap-2"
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
                data-testid={idPrefix === 'desk' ? `venue-mode-${mode.key}` : `mob-venue-mode-${mode.key}`}
                className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[12px] font-extrabold transition-all sm:min-h-[44px] sm:text-[12.5px] ${
                  isActive
                    ? 'border-[#DBA434] bg-[#DBA434] text-[#020D1E] shadow-[0_10px_22px_-10px_rgba(219,164,52,0.75)]'
                    : 'border-[#D3D3D3]/20 bg-[#081C40]/75 text-[#E6EBF0] hover:border-[#DBA434]/65 hover:bg-[#0B2656]'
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
      </div>

      {/* 2. Specialties (up to 3) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-xs font-extrabold text-[#FCD978]">{t.specialtyLabel}</p>
            <span
              className="rounded-md bg-[#DBA434]/18 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums text-[#FCD978]"
              data-testid={idPrefix === 'desk' ? 'selected-count-badge' : 'mob-selected-count-badge'}
            >
              {selectedCategories.length}/{MAX_MULTI_SPECIALTIES}
            </span>
          </div>
          <span className="text-[10.5px] text-[#D3D3D3]/75">{t.specialtyHint}</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {specialtyOptions.map((opt) => {
            const isActive = selectedCategories.includes(opt.key);
            const Icon = SPECIALTY_ICONS[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSpecialtyToggle(opt.key)}
                aria-pressed={isActive}
                data-testid={idPrefix === 'desk' ? `specialty-${opt.key}` : `mob-specialty-${opt.key}`}
                className={`smh-icon-trigger ${opt.iconClass} relative flex min-h-[39px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-center text-[11.5px] font-bold transition-all ${
                  isActive
                    ? 'border-[#DBA434] bg-[#DBA434]/22 text-[#FCD978] shadow-[0_8px_18px_-10px_rgba(219,164,52,0.55)]'
                    : 'border-[#D3D3D3]/18 bg-[#020D1E]/75 text-[#E6EBF0] hover:border-[#DBA434]/60 hover:bg-[#081C40]'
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
            className="mt-1.5 text-[11px] font-semibold text-[#FCD978]"
            data-testid={idPrefix === 'desk' ? 'specialty-limit-notice' : 'mob-specialty-limit-notice'}
          >
            {t.limitWarning}
          </p>
        )}
        {minNoticeLabel && !limitNotice && (
          <p
            className="mt-1.5 rounded-lg border border-[#DBA434]/30 bg-[#DBA434]/10 px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed text-[#FCD978]"
            data-testid={idPrefix === 'desk' ? 'specialty-min-notice' : 'mob-specialty-min-notice'}
          >
            {t.minWarning(minNoticeLabel)}
          </p>
        )}
      </div>

      {/* 3. Brand Name & Optional Logo */}
      <div>
        <label htmlFor={`smh-hero-brand-${idPrefix}`} className="mb-1.5 block text-xs font-extrabold text-[#FCD978]">
          {lang === 'ar' ? '٣ · اسم مطعمك واللوجو' : '3 · Brand name & logo'}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Store
              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#FCD978]/80 start-3.5"
              aria-hidden="true"
            />
            <input
              id={`smh-hero-brand-${idPrefix}`}
              type="text"
              maxLength={48}
              value={brandName}
              onChange={(e) => handleBrandChange(e.target.value)}
              placeholder={t.inputPlaceholder}
              data-testid={idPrefix === 'desk' ? 'hero-brand-input' : 'mob-hero-brand-input'}
              className="h-11 w-full min-w-0 rounded-xl border border-[#D3D3D3]/22 bg-[#020D1E]/92 ps-10 pe-3.5 text-sm font-semibold text-white placeholder-[#D3D3D3]/50 transition-colors focus:border-[#DBA434] focus:outline-none focus:ring-2 focus:ring-[#DBA434]/25"
            />
          </div>

          {logoDataUrl ? (
            <div className="flex h-11 shrink-0 items-center justify-between gap-2 rounded-xl border border-[#DBA434]/70 bg-[#020D1E]/90 px-2.5">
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
                  <img src={logoDataUrl} alt="" className="h-full w-full object-contain" />
                </span>
                <span className="text-[11px] font-bold text-[#FCD978]">{t.changeLogoBtn}</span>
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
              data-testid={idPrefix === 'desk' ? 'hero-logo-btn' : 'mob-hero-logo-btn'}
              title={t.logoPrivacyHint}
              className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#DBA434]/65 bg-[#020D1E]/80 px-3.5 text-xs font-bold text-[#FCD978] transition-colors hover:border-[#FCD978] hover:bg-[#081C40] sm:w-auto"
            >
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{t.uploadLogoBtn}</span>
            </button>
          )}
        </div>

        {logoPalette && (
          <div
            data-testid={idPrefix === 'desk' ? 'hero-logo-palette-chip' : 'mob-hero-logo-palette-chip'}
            className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold text-white"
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
              {lang === 'ar' ? 'يطبق تلقائياً' : 'Applied live'}
            </span>
          </div>
        )}

        {logoError && (
          <p className="mt-1.5 text-[11px] font-semibold text-rose-300">{logoError}</p>
        )}
      </div>

      {/* Demo Order Reassurance */}
      <div
        data-testid={idPrefix === 'desk' ? 'hero-demo-order-notice' : 'mob-hero-demo-order-notice'}
        className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-100"
      >
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        <span>
          {lang === 'ar'
            ? 'طلب تجريبي مجاني — لن يُرسل أي طلب أو يُخصم أي مبلغ فعلي.'
            : 'Demo order only — no real order is sent and nothing is charged.'}
        </span>
      </div>
    </div>
  );

  return (
    <section
      id="hero"
      className="relative scroll-mt-16 overflow-x-clip bg-[#020D1E] pb-8 pt-3 sm:pb-12 sm:pt-6 md:pb-14 md:pt-8 lg:pb-14 lg:pt-9 xl:pb-16 xl:pt-11"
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
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020D1E]/65 via-transparent to-[#020D1E]/75 lg:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/65 to-transparent" />
      <div className="smh-gold-gradient pointer-events-none absolute inset-x-0 bottom-0 h-[3px]" />

      {/* Always-mounted hidden logo file input so iPhone, Desktop Form, and Mobile Drawer ALL share it */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleLogoSelect}
        className="sr-only"
        id="smh-hero-logo-input"
        data-testid="hero-logo-input"
      />

      <div className="relative mx-auto grid max-w-6xl items-start gap-3 px-3.5 sm:gap-5 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-7 lg:px-8 xl:gap-10">
        {/* Mobile-only ultra-compact header so the TALL iPhone owns the entire first mobile screen */}
        <div className="min-w-0 text-center lg:hidden">
          <h1
            className={`text-balance text-[1.32rem] font-extrabold leading-[1.2] text-white [text-shadow:0_2px_18px_rgba(2,13,30,0.9)] sm:text-[1.9rem] ${
              lang === 'en' ? 'smh-font-en-display tracking-tight' : ''
            }`}
          >
            {t.title}
          </h1>
          <p className="mt-1 text-[11px] font-semibold text-[#FCD978]/90">
            {lang === 'ar'
              ? `${activeVenueMeta.label.ar} · ${selectedCategories.map((k) => getDemoCategoryMeta(k).label.ar).join(' + ')} — اسحب المنيو أو اضغط «خصّص»`
              : `${activeVenueMeta.label.en} · Scroll menu or tap Customize`}
          </p>
        </div>

        {/* DESKTOP ONLY: Full Open Side-by-Side Form (Original Beloved Layout) */}
        <div className="hidden min-w-0 flex-col justify-center lg:order-1 lg:col-span-7 lg:flex">
          <div>
            <p className="inline-flex self-start rounded-full border border-[#DBA434]/20 bg-[#020D1E]/72 px-3 py-1 text-xs font-bold tracking-wide text-[#FCD978] backdrop-blur-sm">
              {t.kicker}
            </p>
            <h1
              className={`mt-3 text-balance text-[2.45rem] font-extrabold leading-[1.18] text-white [text-shadow:0_2px_20px_rgba(2,13,30,0.9)] xl:text-[2.65rem] ${
                lang === 'en' ? 'smh-font-en-display tracking-tight' : ''
              }`}
            >
              {t.title}
            </h1>
            <p className="mt-2.5 max-w-xl text-[0.98rem] leading-relaxed text-[#F2F5F8] [text-shadow:0_1px_14px_rgba(2,13,30,0.92)] xl:text-[1rem]">
              {t.subtitle}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            data-testid="hero-desktop-open-form"
            className="mt-5 min-w-0 rounded-2xl border border-[#DBA434]/45 bg-[#041229]/92 p-5 text-white shadow-[0_26px_64px_-16px_rgba(2,13,30,0.85)] backdrop-blur-xl"
          >
            {renderCustomizeFields('desk')}

            {/* Single Clear 2-Destination Choice (Zero Duplicate Buttons) */}
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
              <div
                className="grid grid-cols-2 gap-2.5"
                data-testid="hero-mode-comparison"
              >
                <button
                  type="submit"
                  data-testid="hero-open-full-site-btn"
                  className="smh-btn-glow smh-btn-primary flex cursor-pointer flex-col justify-between rounded-xl px-3.5 py-2.5 text-start text-[#020D1E] transition-transform active:scale-[0.98]"
                >
                  <span className="flex w-full items-center justify-between gap-1 text-[13px] font-black leading-tight">
                    <span>{lang === 'ar' ? 'الموقع الكامل للبراند' : 'Full Brand Site'}</span>
                    <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-[10.5px] font-semibold leading-snug text-[#020D1E]/85">
                    {lang === 'ar'
                      ? 'هوية مطعمك + الأكثر طلباً + المنيو + QR للطاولات.'
                      : 'Full brand story + top dishes + menu + table QR.'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleOpenModePreview(
                      'campaign',
                      phonePageMode === 'campaign' ? 'offers' : 'menu'
                    )
                  }
                  data-testid="hero-open-campaign-full-btn"
                  className="flex cursor-pointer flex-col justify-between rounded-xl border border-[#DBA434]/55 bg-[#081C40]/85 px-3.5 py-2.5 text-start text-white transition-colors hover:border-[#DBA434] hover:bg-[#0B2656]"
                >
                  <span className="flex w-full items-center justify-between gap-1 text-[13px] font-black leading-tight text-[#FCD978]">
                    <span>
                      {phonePageMode === 'campaign'
                        ? lang === 'ar'
                          ? 'تطبيق الطلب (العروض)'
                          : 'Quick App (Offers)'
                        : lang === 'ar'
                        ? 'تطبيق الطلب السريع'
                        : 'Quick Ordering App'}
                    </span>
                    <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-[10.5px] font-medium leading-snug text-[#E6EBF0]/85">
                    {lang === 'ar'
                      ? 'المنيو بالبحث + صفحة عروض إعلانات + سلة فورية.'
                      : 'Menu search + ad offers page + instant cart.'}
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-end text-[11px]">
                <a
                  href="#problem"
                  className="font-semibold text-[#D3D3D3]/90 underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#FCD978]"
                >
                  {t.journeyLink}
                </a>
              </div>
            </div>
          </form>

          {/* Trust Line (Desktop) */}
          <div
            className="mt-2.5 flex items-center gap-2 rounded-lg bg-[#020D1E]/68 px-3 py-1.5 text-[11px] font-semibold text-[#E6EBF0] backdrop-blur-sm"
            data-testid="hero-trust-strip"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#DBA434]" aria-hidden="true" />
            <span>{t.trustLine}</span>
          </div>
        </div>

        {/* LIVE INTERACTIVE IPHONE (First & Tall on Mobile, Side-by-Side on Desktop) */}
        <div
          ref={phoneContainerRef}
          id="smh-live-phone"
          className="relative min-w-0 scroll-mt-20 lg:order-2 lg:col-span-5"
        >
          <div className="mb-2 hidden justify-center lg:flex" data-testid="phone-stage-badge">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#DBA434]/45 bg-[#020D1E]/85 px-3 py-1 text-[11px] font-bold text-[#FCD978] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4ADE80]"
              />
              <span className="truncate">{t.phoneStageBadge}</span>
            </span>
          </div>

          <div className="relative">
            <SmhLivePhonePreview
              lang={lang}
              venueMode={venueMode}
              selectedCategories={selectedCategories}
              brandName={brandName}
              logoUrl={logoDataUrl}
              logoPalette={logoPalette}
              onUploadLogoClick={() => fileInputRef.current?.click()}
              onBrandNameChange={handleBrandChange}
              onPhoneThemeChange={setPhoneTheme}
              onOpenFullPreview={handleOpenModePreview}
              onPageModeChange={setPhonePageMode}
            />

            {/* MOBILE ONLY: Draggable Messenger-Style Floating Customize Bubble */}
            {!mobileCustomizeOpen && isPhoneVisible && (
              <button
                type="button"
                onPointerDown={handleFabPointerDown}
                onPointerMove={handleFabPointerMove}
                onPointerUp={handleFabPointerUp}
                onPointerCancel={handleFabPointerUp}
                data-testid="mobile-customize-side-tab"
                aria-expanded={mobileCustomizeOpen}
                aria-label={lang === 'ar' ? 'خصّص اسم ومكان وقسم مطعمك (اسحبني لأي مكان)' : 'Customize (drag anywhere)'}
                style={
                  fabPos
                    ? { left: `${fabPos.x}px`, top: `${fabPos.y}px` }
                    : { left: '6px', top: '126px' }
                }
                className={`fixed z-40 flex h-[46px] w-[46px] touch-none flex-col items-center justify-center rounded-full border-2 border-[#DBA434]/90 bg-[#041229]/82 text-[#FCD978] shadow-[0_12px_28px_-6px_rgba(2,13,30,0.88),0_0_0_2px_rgba(219,164,52,0.16)] backdrop-blur-md lg:hidden ${
                  isDraggingFab ? 'cursor-grabbing scale-110' : 'cursor-grab active:scale-95 transition-transform'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#DBA434]" aria-hidden="true" />
                <span className="mt-0.5 text-[8.5px] font-black leading-none">
                  {lang === 'ar' ? 'خصّص' : 'Edit'}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#020D1E] bg-[#4ADE80]"
                />
              </button>
            )}
          </div>

          {/* MOBILE ONLY: 2 Distinct Destination CTAs (Customize stays in the draggable bubble!) */}
          <div className="mx-auto mt-3.5 grid max-w-[354px] grid-cols-2 gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => handleOpenModePreview('full')}
              data-testid="mobile-open-full-site-btn"
              className="smh-btn-glow smh-btn-primary inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-extrabold text-[#020D1E] transition-transform active:scale-95"
            >
              <span className="truncate">
                {lang === 'ar' ? 'الموقع الكامل' : 'Full Site'}
              </span>
              <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                handleOpenModePreview(
                  'campaign',
                  phonePageMode === 'campaign' ? 'offers' : 'menu'
                )
              }
              data-testid="mobile-open-campaign-btn"
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#DBA434]/65 bg-[#041229]/92 px-3 text-[12px] font-extrabold text-[#FCD978] shadow-md backdrop-blur-md transition-transform active:scale-95"
            >
              <span className="truncate">
                {phonePageMode === 'campaign'
                  ? lang === 'ar'
                    ? 'صفحة العروض'
                    : 'Offers Page'
                  : lang === 'ar'
                  ? 'تطبيق الطلب السريع'
                  : 'Quick App'}
              </span>
              <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE ONLY: Translucent Floating Air-Card (live iPhone stays clearly visible behind/above!) */}
      {mobileCustomizeOpen && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center p-2.5 lg:hidden"
          role="dialog"
          aria-modal="false"
          aria-label={lang === 'ar' ? 'تخصيص معاينة مطعمك' : 'Customize your menu preview'}
          data-testid="mobile-customize-drawer"
        >
          {/* Very light tap-to-dismiss edge scrim so the iPhone stays vivid & bright behind */}
          <button
            type="button"
            aria-label={lang === 'ar' ? 'إغلاق لوحة التخصيص' : 'Close customize card'}
            onClick={() => setMobileCustomizeOpen(false)}
            className="pointer-events-auto fixed inset-0 cursor-default bg-[#020D1E]/18"
          />
          <div
            className="pointer-events-auto relative w-full max-w-md max-h-[58vh] overflow-y-auto rounded-3xl border border-[#DBA434]/60 bg-[#041229]/78 px-4 pb-5 pt-2.5 text-white shadow-[0_-18px_50px_rgba(2,13,30,0.72)] backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Floating Card Handle & Header */}
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/35" aria-hidden="true" />
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/15 pb-2">
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-white">
                  {lang === 'ar' ? 'عدّل وشوف الآيفون بيتغيّر فوراً' : 'Edit & watch iPhone update live'}
                </p>
                <p className="truncate text-[10.5px] font-medium text-[#FCD978]">
                  {brandName.trim() || primaryMeta.defaultBrand[lang]} ·{' '}
                  {selectedCategories.map((k) => getDemoCategoryMeta(k).label[lang]).join(' + ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileCustomizeOpen(false)}
                aria-label={lang === 'ar' ? 'إغلاق التخصيص' : 'Close'}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setMobileCustomizeOpen(false);
                handleOpenModePreview('full');
              }}
            >
              {renderCustomizeFields('mob')}

              <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => setMobileCustomizeOpen(false)}
                  data-testid="mobile-customize-apply-btn"
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DBA434] bg-[#DBA434]/15 text-xs font-extrabold text-[#FCD978]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lang === 'ar' ? 'شوف النتيجة على الآيفون' : 'View on iPhone'}
                  </span>
                </button>

                <button
                  type="submit"
                  className="smh-btn-glow smh-btn-primary inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold text-[#020D1E]"
                >
                  <span>{t.submitBtn}</span>
                  <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileCustomizeOpen(false);
                    handleOpenModePreview(
                      'campaign',
                      phonePageMode === 'campaign' ? 'offers' : 'menu'
                    );
                  }}
                  className="w-full cursor-pointer py-1.5 text-center text-[11.5px] font-bold text-[#FCD978] underline decoration-[#DBA434]/70 underline-offset-4"
                >
                  {phonePageMode === 'campaign'
                    ? lang === 'ar'
                      ? 'أو افتح صفحة العروض (تطبيق الطلب السريع)'
                      : 'Or open Offers Page'
                    : lang === 'ar'
                    ? 'أو افتح تطبيق الطلب السريع (المنيو + العروض)'
                    : 'Or open Quick Ordering App'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Secondary Support Dock — BELOW Hero on desktop, neatly pushed down on mobile so Hero stays pure iPhone */}
      <div
        className="relative mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 pt-6 sm:px-6 md:max-w-2xl lg:mt-9 lg:max-w-6xl lg:border-t-0 lg:px-8 lg:pt-0"
        data-testid="hero-support-dock"
      >
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-[#020D1E]/68 px-3 py-1.5 text-[11px] font-semibold text-[#E6EBF0] lg:hidden">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#DBA434]" aria-hidden="true" />
          <span>{t.trustLine}</span>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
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

      {/* Smart Mobile Floating Jump Button (appears when user scrolls past iPhone) */}
      {hasInteracted && !isPhoneVisible && !mobileCustomizeOpen && (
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
