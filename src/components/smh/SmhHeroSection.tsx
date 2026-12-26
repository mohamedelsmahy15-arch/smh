import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Coffee,
  Drumstick,
  Fish,
  IceCreamCone,
  ImagePlus,
  Layers,
  Monitor,
  Pizza,
  ShieldCheck,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  VENUE_MODES,
  getDemoCategoryMeta,
  getSpecialtiesForVenueMode,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import { buildPreviewUrl, type SmhLang } from '../../utils/smhSite';
import { SmhLivePhonePreview } from './SmhLivePhonePreview';

interface SmhHeroSectionProps {
  lang: SmhLang;
  onNavigatePreview: (url: string) => void;
}

const SPECIALTY_ICONS: Record<HeroDemoCategoryKey, typeof UtensilsCrossed> = {
  waqid: UtensilsCrossed,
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
    kicker: 'إسكندرية · للمطاعم والكافيهات',
    title: 'إعلانك جاب الزبون… خلّيه يطلب.',
    subtitle:
      'جرّب منيو تفاعلي باسم مطعمك وصور أكل واضحة، وشوف إزاي رسالة الطلب بتوصل جاهزة على واتساب.',
    venueLabel: '١ · نوع مكانك',
    specialtyLabel: '٢ · التخصص',
    inputLabel: 'اكتب اسم مطعمك',
    inputPlaceholder: 'اكتب اسم مطعمك أو كافيهك…',
    uploadLogoBtn: 'لوجو (اختياري)',
    changeLogoLabel: 'تغيير اللوجو المرفوع',
    removeLogoLabel: 'إزالة اللوجو',
    logoTooBig: 'من فضلك اختار صورة أصغر من 4 ميجا.',
    logoBadType: 'ارفع صورة بصيغة PNG أو JPG أو WebP أو SVG.',
    logoPrivacyHint: 'اللوجو يظهر داخل المعاينة على جهازك فقط — لا يتم رفعه لأي سيرفر.',
    submitBtn: 'افتح المعاينة الكاملة',
    journeyLink: 'شوف رحلة الطلب',
    step2Prefix:
      'عايز رأي سريع؟ ابعت اللوجو ولينك صفحتك على واتساب (01024235205) لمراجعة يدوية مجانية ·',
    otherBizLink: 'نشاطك مش مطعم؟',
    liveHint: 'الآيفون قدامك شغّال فعلياً: ضيف صنف، جرّب بيانات خفيفة، وشوف رسالة واتساب بتوصل إزاي.',
    customSysNote: 'المدير بصلاحيات · الكاشير · شاشة المطبخ: تصوّر قابل للتخصيص حسب شغلك',
  },
  en: {
    kicker: 'Alexandria · For Restaurants & Cafes',
    title: 'Your ad brought the customer… let them order.',
    subtitle:
      'Try an interactive menu with your brand name and vivid food photos, and see how the WhatsApp order arrives ready.',
    venueLabel: '1 · Venue type',
    specialtyLabel: '2 · Specialty',
    inputLabel: 'Type your restaurant name',
    inputPlaceholder: 'Type your venue name…',
    uploadLogoBtn: 'Logo (optional)',
    changeLogoLabel: 'Change uploaded logo',
    removeLogoLabel: 'Remove logo',
    logoTooBig: 'Please pick an image smaller than 4 MB.',
    logoBadType: 'Please upload a PNG, JPG, WebP, or SVG image.',
    logoPrivacyHint: 'Your logo stays locally in this browser preview — never uploaded.',
    submitBtn: 'Open Full Preview',
    journeyLink: 'See the order journey',
    step2Prefix:
      'Want honest feedback? Send your logo & Facebook link on WhatsApp (01024235205) for a free manual review ·',
    otherBizLink: 'Not a restaurant?',
    liveHint: 'This iPhone works live right here: add items, enter quick details, and see the WhatsApp message arrive.',
    customSysNote: 'Manager roles · Cashier · Kitchen screen: customizable workflow concept',
  },
} as const;

export function SmhHeroSection({ lang, onNavigatePreview }: SmhHeroSectionProps) {
  const [venueMode, setVenueMode] = useState<VenueMode>('restaurant');
  const [selectedSample, setSelectedSample] = useState<HeroDemoCategoryKey>('waqid');
  const [brandName, setBrandName] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = HERO_COPY[lang];
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const specialtyOptions = getSpecialtiesForVenueMode(venueMode);
  const activeMeta = getDemoCategoryMeta(selectedSample);

  const handleVenueModeChange = (nextMode: VenueMode) => {
    setVenueMode(nextMode);
    const nextSpecs = getSpecialtiesForVenueMode(nextMode);
    if (!nextSpecs.some((s) => s.key === selectedSample)) {
      setSelectedSample(nextSpecs[0].key);
    }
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
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearLogo = () => {
    setLogoDataUrl(null);
    setLogoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onNavigatePreview(
      buildPreviewUrl({
        sample: activeMeta.previewSample,
        tier: 'smart',
        challenge: true,
        brand: brandName.trim() || undefined,
      })
    );
  };

  // Spotlight Scrim: rich legibility directly behind headline & controls,
  // opening wide across Stanley Bridge & Alexandria's turquoise sea.
  const scrimGradient =
    lang === 'ar'
      ? 'linear-gradient(270deg, rgba(2, 13, 30, 0.90) 0%, rgba(2, 13, 30, 0.78) 43%, rgba(8, 28, 64, 0.30) 68%, rgba(2, 13, 30, 0.14) 100%)'
      : 'linear-gradient(90deg, rgba(2, 13, 30, 0.90) 0%, rgba(2, 13, 30, 0.78) 43%, rgba(8, 28, 64, 0.30) 68%, rgba(2, 13, 30, 0.14) 100%)';

  return (
    <section
      id="hero"
      className="relative scroll-mt-16 overflow-hidden bg-[#020D1E] pb-16 pt-10 sm:pb-22 sm:pt-12"
    >
      {/* Signature Stanley Bridge aerial backdrop — brightened to reveal Alexandria's natural sea & sky */}
      <img
        src="/assets/smh/stanley-aerial.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.88] brightness-[1.06] contrast-[1.04] saturate-[1.08]"
      />
      {/* Directional Spotlight Scrim preserving copy clarity while showcasing the bridge */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: scrimGradient }}
      />
      {/* Subtle bottom fade into deep navy band */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/60 to-transparent" />
      <div className="smh-gold-gradient pointer-events-none absolute inset-x-0 bottom-0 h-[3px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-9 lg:px-8">
        {/* Primary Column: Headline + Two-Level Interactive Control Panel */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="inline-flex self-start rounded-full bg-[#020D1E]/55 px-3 py-1 text-xs font-bold tracking-wide text-[#FCD978] backdrop-blur-sm">
            {t.kicker}
          </p>

          <h1
            className={`mt-3 text-balance text-3xl font-extrabold leading-[1.28] text-white [text-shadow:0_2px_18px_rgba(2,13,30,0.72)] sm:text-[2.7rem] sm:leading-[1.2] ${
              lang === 'en' ? 'smh-font-en-display tracking-tight' : ''
            }`}
          >
            {t.title}
          </h1>

          <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#F2F5F8] [text-shadow:0_1px_12px_rgba(2,13,30,0.78)] sm:text-[1.02rem]">
            {t.subtitle}
          </p>

          {/* Deep Midnight Navy Glass Panel */}
          <form
            onSubmit={handleSubmit}
            className="mt-5 rounded-2xl border border-[#DBA434]/45 bg-[#041229]/84 p-4 text-white shadow-[0_26px_64px_-16px_rgba(2,13,30,0.82)] backdrop-blur-xl sm:p-5"
          >
            {/* Level 1: Primary Venue Type (Restaurant / Cafe / Both) */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#FCD978]">{t.venueLabel}</p>
              <a
                href="#problem"
                className="text-[11px] font-semibold text-[#D3D3D3] underline decoration-[#DBA434]/80 underline-offset-4 transition-colors hover:text-[#FCD978]"
              >
                {t.journeyLink}
              </a>
            </div>

            <div
              className="mt-2.5 grid grid-cols-3 gap-2"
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
                    className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-all sm:text-[13px] ${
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

            {/* Level 2: Dynamic Specialty Chips */}
            <div className="mt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="text-[11px] font-bold text-[#D3D3D3]">{t.specialtyLabel}</p>
                {venueMode === 'both' && (
                  <span className="rounded bg-[#074C40]/80 px-2 py-0.5 text-[10px] font-bold text-[#FCD978]">
                    {lang === 'ar'
                      ? '+ تم دمج ركن الكافيه والقهوة تلقائياً'
                      : '+ Cafe section merged automatically'}
                  </span>
                )}
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {specialtyOptions.map((opt) => {
                  const isActive = opt.key === selectedSample;
                  const Icon = SPECIALTY_ICONS[opt.key];
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSelectedSample(opt.key)}
                      aria-pressed={isActive}
                      data-testid={`specialty-${opt.key}`}
                      className={`smh-icon-trigger ${opt.iconClass} flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-bold transition-all ${
                        isActive
                          ? 'border-[#DBA434] bg-[#DBA434]/18 text-[#FCD978] shadow-[0_8px_18px_-10px_rgba(219,164,52,0.5)]'
                          : 'border-[#D3D3D3]/16 bg-[#020D1E]/75 text-[#E6EBF0] hover:border-[#DBA434]/60 hover:bg-[#081C40]'
                      }`}
                    >
                      <Icon
                        className={`smh-ico h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#FCD978]' : 'text-[#D3D3D3]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Identity Row: Brand Name + Inline Optional Logo Upload */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <div className="flex flex-1 items-stretch gap-2">
                <label htmlFor="smh-hero-brand" className="sr-only">
                  {t.inputLabel}
                </label>
                <div className="relative flex-1">
                  <Store
                    className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#FCD978]/80 start-3.5"
                    aria-hidden="true"
                  />
                  <input
                    id="smh-hero-brand"
                    type="text"
                    maxLength={48}
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder={t.inputPlaceholder}
                    className="h-12 w-full rounded-xl border border-[#D3D3D3]/22 bg-[#020D1E]/90 ps-10 pe-3.5 text-sm font-semibold text-white placeholder-[#D3D3D3]/50 transition-colors focus:border-[#DBA434] focus:outline-none focus:ring-2 focus:ring-[#DBA434]/25"
                  />
                </div>

                {/* Inline optional logo picker right next to brand name (single identity step) */}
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
                  <div className="relative flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-[#DBA434]/65 bg-[#020D1E]/90 px-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={t.changeLogoLabel}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-white"
                    >
                      <img
                        src={logoDataUrl}
                        alt=""
                        className="h-full w-full object-contain"
                      />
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
                    className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#DBA434]/55 bg-[#020D1E]/75 px-3 text-[11px] font-bold text-[#FCD978] transition-colors hover:border-[#FCD978] hover:bg-[#081C40]"
                    title={t.logoPrivacyHint}
                  >
                    <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="hidden whitespace-nowrap sm:inline">{t.uploadLogoBtn}</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="smh-btn-glow smh-btn-primary inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold text-[#020D1E]"
              >
                <span>{t.submitBtn}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {logoError ? (
              <p className="mt-2 text-[11px] font-semibold text-rose-300">{logoError}</p>
            ) : (
              <p className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#D3D3D3]/85">
                <span>{t.liveHint}</span>
              </p>
            )}
          </form>

          {/* Honest Step-2 manual review & non-restaurant anchor */}
          <p className="mt-4 inline-block self-start rounded-lg bg-[#020D1E]/72 px-3 py-2 text-xs leading-relaxed text-[#E6EBF0] backdrop-blur-sm">
            {t.step2Prefix}{' '}
            <a
              href="#contact"
              className="font-bold text-[#FCD978] underline underline-offset-4 transition-colors hover:text-white"
            >
              {t.otherBizLink}
            </a>
          </p>

          <div className="mt-2.5 inline-flex self-start items-center gap-2 rounded-lg bg-[#020D1E]/68 px-2.5 py-1.5 text-[11px] text-[#E6EBF0]/90 backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#DBA434]" aria-hidden="true" />
            <Monitor className="h-3.5 w-3.5 shrink-0 text-[#D3D3D3]/80" aria-hidden="true" />
            <span>{t.customSysNote}</span>
          </div>
        </div>

        {/* Secondary Column: Realistic Interactive iPhone Preview */}
        <div className="lg:col-span-5">
          <SmhLivePhonePreview
            lang={lang}
            venueMode={venueMode}
            category={selectedSample}
            brandName={brandName}
            logoUrl={logoDataUrl}
            onUploadLogoClick={() => fileInputRef.current?.click()}
          />
        </div>
      </div>
    </section>
  );
}
