import { useEffect, useState } from 'react';
import { ArrowDown, Calendar, Check, Pencil, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { AppConfig, TemplateLayout } from '../types';
import { BrandEmblemFlame, EmberAtmosphere, LiveBeacon } from './LuxuryMotion';
import { isSectionAvailable, scrollToTarget } from '../utils/navigation';
import { BrandLogoMark } from './BrandLogoMark';

interface HeroProps {
  config: AppConfig;
  layout: TemplateLayout;
  activePreset?: string;
  isOpen: boolean;
  showGrillAtmosphere?: boolean;
  availableSections: Set<string>;
  onStartOrder: () => void;
  onEditBrandName?: (nextName: string) => void;
}

export function Hero({
  config,
  layout,
  activePreset = '',
  isOpen,
  showGrillAtmosphere = false,
  availableSections,
  onStartOrder,
  onEditBrandName,
}: HeroProps) {
  const { business, hero, ui, seo } = config;
  const [imgFailed, setImgFailed] = useState(false);
  const [editingBrand, setEditingBrand] = useState(false);
  const [brandDraft, setBrandDraft] = useState(business.name);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.image]);

  useEffect(() => {
    setBrandDraft(business.name);
  }, [business.name]);

  const commitBrandEdit = () => {
    const clean = brandDraft.trim().slice(0, 48);
    setEditingBrand(false);
    if (!clean) {
      setBrandDraft(business.name);
      return;
    }
    if (clean !== business.name) {
      onEditBrandName?.(clean);
    }
  };

  const renderEditableBrandLabel = (
    textClass: string,
    textColor: string,
    useLightSurfaceControls: boolean
  ) => {
    if (editingBrand && onEditBrandName) {
      return (
        <span className="inline-flex max-w-full items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <input
            type="text"
            autoFocus
            maxLength={48}
            value={brandDraft}
            onChange={(e) => setBrandDraft(e.target.value)}
            onBlur={commitBrandEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitBrandEdit();
              } else if (e.key === 'Escape') {
                setBrandDraft(business.name);
                setEditingBrand(false);
              }
            }}
            data-testid="hero-inline-brand-input"
            aria-label="تعديل اسم مطعمك"
            className={`min-w-[160px] max-w-[280px] rounded-xl border px-3 py-1 font-display text-lg font-bold outline-none sm:text-2xl ${
              useLightSurfaceControls
                ? 'border-black/25 bg-white text-slate-900 focus:border-amber-600'
                : 'border-[#DBA434]/70 bg-black/75 text-white focus:border-[#FCD978]'
            }`}
          />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              commitBrandEdit();
            }}
            aria-label="حفظ الاسم"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setBrandDraft(business.name);
              setEditingBrand(false);
            }}
            aria-label="إلغاء"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-black/50 text-white/80 hover:bg-black/70"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </span>
      );
    }

    if (onEditBrandName) {
      return (
        <button
          type="button"
          onClick={() => {
            setBrandDraft(business.name);
            setEditingBrand(true);
          }}
          data-testid="hero-inline-brand-btn"
          title="اضغط لتعديل اسم مطعمك فوراً"
          className="group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg text-right transition-opacity hover:opacity-90"
        >
          <span className={textClass} style={{ color: textColor }}>
            {business.name}
          </span>
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border opacity-75 transition-all group-hover:opacity-100 ${
              useLightSurfaceControls
                ? 'border-black/15 bg-black/5 text-slate-700'
                : 'border-white/25 bg-black/40 text-[#FCD978]'
            }`}
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
      );
    }

    return (
      <span className={textClass} style={{ color: textColor }}>
        {business.name}
      </span>
    );
  };

  const showImage = Boolean(hero.image) && !imgFailed;
  const isBooking = business.mode === 'booking';
  const CtaIcon = isBooking ? Calendar : ShoppingBag;
  const backdropMode: 'dark' | 'light' =
    config.theme?.presets?.[activePreset]?.mode === 'light' ? 'light' : 'dark';
  const renderOpenStatusBadge = (onDarkPhoto: boolean) => (
    <span
      data-testid="hero-open-status"
      className="inline-flex items-center gap-1.5 font-semibold"
      style={{
        color: isOpen
          ? onDarkPhoto
            ? '#7ae09c'
            : 'var(--t-success)'
          : onDarkPhoto
            ? '#fcd34d'
            : 'var(--t-danger)',
      }}
    >
      <LiveBeacon isOpen={isOpen} />
      <span>
        {isOpen
          ? ui.openNow
          : `${ui.closedNow} · ${business.workingHours.display}`}
      </span>
    </span>
  );

  const renderClosedReassurance = (onDarkPhoto: boolean) =>
    !isOpen ? (
      <p
        data-testid="hero-closed-reassurance"
        className="mt-2.5 inline-flex max-w-xl items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold leading-snug"
        style={{
          borderColor: onDarkPhoto
            ? 'rgba(252,211,77,0.4)'
            : 'color-mix(in srgb, var(--t-danger) 30%, var(--t-line))',
          backgroundColor: onDarkPhoto
            ? 'rgba(10,12,17,0.68)'
            : 'color-mix(in srgb, var(--t-surface) 92%, var(--t-bg))',
          color: onDarkPhoto ? '#fef3c7' : 'var(--t-ink)',
        }}
      >
        <span>
          تقدر تتصفح المنيو وتجهّز طلب مسبق عبر واتساب — ونأكد معك فور الفتح.
        </span>
      </p>
    ) : null;

  const renderHeroLogoLockup = (variant: 'default' | 'street' = 'default', heroBackdrop: 'dark' | 'light' = backdropMode) => {
    if (!business.logo) return null;
    const isLightSurface = heroBackdrop === 'light' && !showImage;
    const brandColor =
      heroBackdrop === 'dark' && showImage ? '#f6f1ea' : 'var(--t-ink)';
    return (
      <div className="anim-hero-rise mt-2.5 flex min-w-0 items-center gap-2.5 sm:mt-3.5 sm:gap-3" style={{ animationDelay: '40ms' }}>
        <BrandLogoMark
          src={business.logo}
          alt={business.name}
          surface={business.logoSurface}
          backdropMode={heroBackdrop}
          size="hero"
          variant={variant}
          dataTestId="preview-hero-logo"
        />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          {renderEditableBrandLabel(
            'font-display truncate text-lg font-bold leading-tight sm:text-2xl',
            brandColor,
            isLightSurface
          )}
          {business.establishedYear && (
            <span
              className="rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] tabular-nums"
              style={{
                borderColor: heroBackdrop === 'dark' && showImage ? 'rgba(214,182,124,0.45)' : 'var(--t-line)',
                color: heroBackdrop === 'dark' && showImage ? '#e2c99d' : 'var(--t-secondary)',
                backgroundColor: heroBackdrop === 'dark' && showImage ? 'rgba(10,12,17,0.45)' : 'transparent',
              }}
            >
              منذ {business.establishedYear}
            </span>
          )}
        </div>
      </div>
    );
  };
  const renderHeroWordmark = (heroBackdrop: 'dark' | 'light' = backdropMode, showFlame = false) => {
    const isPlaceholderBrand = business.name === 'اسم مطعمك' || business.name === 'اسم مكانك';
    const isLightSurface = heroBackdrop === 'light' && !showImage;
    const brandColor =
      heroBackdrop === 'dark' && showImage
        ? isPlaceholderBrand
          ? '#f0d8a8'
          : '#f6f1ea'
        : 'var(--t-accent)';
    return (
      <div className="anim-hero-rise mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:mt-3.5" style={{ animationDelay: '40ms' }}>
        {showFlame && !isBooking && <BrandEmblemFlame immediate className="h-7 w-7 sm:h-9 sm:w-9" />}
        {renderEditableBrandLabel(
          `font-display font-bold leading-tight ${
            isPlaceholderBrand
              ? 'text-xl sm:text-2xl opacity-90'
              : 'text-2xl sm:text-4xl'
          }`,
          brandColor,
          isLightSurface
        )}
        {business.establishedYear && (
          <span
            className="text-[11px] font-semibold tracking-wider tabular-nums"
            style={{ color: heroBackdrop === 'dark' && showImage ? '#d6b67c' : 'var(--t-secondary)' }}
          >
            منذ {business.establishedYear}
          </span>
        )}
      </div>
    );
  };
  const secondaryTarget =
    hero.secondaryCtaTarget && isSectionAvailable(hero.secondaryCtaTarget, availableSections)
      ? hero.secondaryCtaTarget
      : availableSections.has('menu')
        ? '#menu'
        : '#top';

  const handleSecondaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (secondaryTarget.startsWith('#')) {
      e.preventDefault();
      scrollToTarget(secondaryTarget);
    }
  };

  /* ── Variant A: ALEX-SEA / MIDNIGHT-SEA (Mediterranean coastal arch for seafood/cafe/gelato, clean frame for pizza/grill/burger) ── */
  if (activePreset === 'alex-sea' || activePreset === 'midnight-sea') {
    const useCoastalArch = /سمك|أسماك|اسماك|بحر|سي فود|كافيه|قهو|جيلاتي|حلويات|seafood|cafe|gelato/i.test(
      `${seo?.servesCuisine || ''} ${business.businessType || ''}`
    );
    return (
      <section
        id="top"
        className="relative w-full overflow-hidden border-b"
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
        }}
      >
        <div
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: 'var(--t-accent)' }}
        />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-12">
          {/* Image first on mobile for instant Facebook-ad craving hook */}
          {showImage && (
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div
                className={`relative mx-auto max-w-sm overflow-hidden border-2 p-1.5 sm:max-w-md lg:max-w-none ${
                  useCoastalArch ? 'rounded-t-[999px]' : 'rounded-2xl'
                }`}
                style={{
                  borderColor: 'color-mix(in srgb, var(--t-secondary) 55%, var(--t-line))',
                  backgroundColor: 'var(--t-surface)',
                }}
              >
                <div
                  className={`overflow-hidden ${
                    useCoastalArch ? 'aspect-[4/4.2] rounded-t-[999px]' : 'aspect-[4/3.4] rounded-xl'
                  }`}
                >
                  <img
                    src={hero.image}
                    alt={hero.imageAlt || business.name}
                    referrerPolicy="no-referrer"
                    fetchPriority="high"
                    decoding="async"
                    onError={() => setImgFailed(true)}
                    className="anim-ken-burns h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          <div className={`order-2 lg:order-1 ${showImage ? 'lg:col-span-7' : 'lg:col-span-10'}`}>
            <div
              className="inline-flex flex-wrap items-center gap-2 border-b pb-2 text-xs font-semibold sm:text-sm"
              style={{
                borderColor: 'color-mix(in srgb, var(--t-secondary) 45%, transparent)',
                color: 'var(--t-accent)',
              }}
            >
              <span>{hero.eyebrow}</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              {renderOpenStatusBadge(false)}
            </div>

            {business.logo ? renderHeroLogoLockup('default') : renderHeroWordmark(backdropMode)}

            <h1
              className="anim-hero-rise font-display mt-2.5 text-2xl font-bold leading-[1.28] sm:text-4xl lg:text-[2.55rem]"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '60ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-2.5 max-w-xl text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '100ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3" style={{ animationDelay: '130ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-bold shadow-md sm:gap-2 sm:px-7 sm:text-base"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <CtaIcon className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
                <span className="truncate">{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="tactile inline-flex min-h-[48px] items-center justify-center gap-1.5 border px-3 text-[13px] font-semibold sm:gap-2 sm:px-6 sm:text-base"
                style={{
                  borderColor: 'var(--t-line)',
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <span className="truncate">{hero.secondaryCta}</span>
                <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>
            </div>

            {renderClosedReassurance(false)}

            <p className="mt-3.5 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
              {hero.trustNote}
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant B: ALEX-RETRO (Vintage Corniche postcard frame with established stamp) ── */
  if (activePreset === 'alex-retro') {
    return (
      <section
        id="top"
        className="w-full border-b px-4 py-6 sm:px-6 sm:py-10"
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
        }}
      >
        <div
          className="mx-auto max-w-6xl overflow-hidden border-2 p-2 sm:p-3"
          style={{
            backgroundColor: 'var(--t-surface)',
            borderColor: 'color-mix(in srgb, var(--t-secondary) 55%, var(--t-line))',
            borderRadius: 'var(--t-radius-card)',
          }}
        >
          <div
            className="grid grid-cols-1 items-center gap-6 border p-4 sm:p-8 lg:grid-cols-12 lg:gap-10"
            style={{
              borderColor: 'var(--t-line)',
              borderRadius: 'calc(var(--t-radius-card) - 4px)',
            }}
          >
            {/* Image-first showcase for instant visual emotion */}
            {showImage && (
              <div className="relative order-1 lg:order-1 lg:col-span-6">
                <div
                  className="aspect-[16/11] overflow-hidden border sm:aspect-[4/3]"
                  style={{
                    borderColor: 'var(--t-line)',
                    borderRadius: 'var(--t-radius-card)',
                  }}
                >
                  <img
                    src={hero.image}
                    alt={hero.imageAlt || business.name}
                    referrerPolicy="no-referrer"
                    fetchPriority="high"
                    decoding="async"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                {business.establishedYear && (
                  <div
                    className="absolute -bottom-3 right-4 flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 text-center shadow-md sm:h-16 sm:w-16"
                    style={{
                      backgroundColor: 'var(--t-accent)',
                      borderColor: 'var(--t-surface)',
                      color: 'var(--t-accent-ink)',
                    }}
                  >
                    <span className="text-[9px] font-bold leading-none">تأسس</span>
                    <span className="font-display text-sm font-bold leading-tight tabular-nums sm:text-base">
                      {business.establishedYear}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className={`order-2 pt-2 lg:order-2 lg:pt-0 ${showImage ? 'lg:col-span-6' : 'lg:col-span-10'}`}>
              <div
                className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold"
                style={{ color: 'var(--t-secondary)' }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hero.eyebrow}</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                {renderOpenStatusBadge(false)}
              </div>

              {business.logo ? renderHeroLogoLockup('default') : renderHeroWordmark(backdropMode)}
              <h1
                className="anim-hero-rise font-display mt-2.5 text-2xl font-bold leading-[1.26] sm:text-4xl lg:text-[2.6rem]"
                style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '60ms' }}
              >
                {hero.headline}
              </h1>

              <p
                className="anim-hero-rise mt-2.5 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--t-ink-muted)', animationDelay: '100ms' }}
              >
                {hero.subheadline}
              </p>

              <div className="anim-hero-rise mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3" style={{ animationDelay: '130ms' }}>
                <button
                  type="button"
                  onClick={onStartOrder}
                  className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-bold sm:gap-2 sm:px-7 sm:text-base"
                  style={{
                    backgroundColor: 'var(--t-accent)',
                    color: 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <CtaIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{hero.primaryCta}</span>
                </button>

                <a
                  href={secondaryTarget}
                  onClick={handleSecondaryClick}
                  className="tactile inline-flex min-h-[48px] items-center justify-center gap-1.5 border px-3 text-[13px] font-semibold sm:gap-2 sm:px-6 sm:text-base"
                  style={{
                    borderColor: 'var(--t-line)',
                    backgroundColor: 'var(--t-bg)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <span className="truncate">{hero.secondaryCta}</span>
                  <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </a>
              </div>

              {renderClosedReassurance(false)}

              <p className="mt-3.5 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
                {hero.trustNote}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant C: STREET-BOLD (Image-first on mobile, asymmetric high-impact split on desktop) ── */
  if (layout === 'street-bold') {
    return (
      <section
        id="top"
        className="w-full border-b-2"
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10">
          {showImage && (
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div
                className="layout-street-card aspect-[16/10] overflow-hidden lg:aspect-[4/5]"
                style={{ backgroundColor: 'var(--t-surface-elevated)' }}
              >
                <img
                  src={hero.image}
                  alt={hero.imageAlt || business.name}
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          <div className={`order-2 lg:order-1 ${showImage ? 'lg:col-span-7' : 'lg:col-span-10'}`}>
            <div
              className="inline-flex flex-wrap items-center gap-2 border-2 px-3 py-1 text-xs font-extrabold uppercase"
              style={{
                borderColor: 'var(--t-line)',
                backgroundColor: 'var(--t-surface-elevated)',
                color: 'var(--t-ink)',
              }}
            >
              <span>{hero.eyebrow}</span>
              <span aria-hidden="true">·</span>
              {renderOpenStatusBadge(false)}
            </div>

            {business.logo ? renderHeroLogoLockup('street') : renderHeroWordmark(backdropMode)}

            <h1
              className="anim-hero-rise font-display mt-2.5 text-2xl font-black leading-[1.2] sm:text-4xl lg:text-[2.65rem]"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '60ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-2.5 max-w-xl text-sm font-medium leading-relaxed sm:text-base"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '100ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3" style={{ animationDelay: '130ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="layout-street-btn btn-sheen btn-sheen-intro inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-black sm:min-h-[50px] sm:gap-2 sm:px-7 sm:text-base"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                }}
              >
                <CtaIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                <span className="truncate">{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="layout-street-btn inline-flex min-h-[48px] items-center justify-center gap-1.5 px-3 text-[13px] font-extrabold sm:min-h-[50px] sm:gap-2 sm:px-6 sm:text-base"
                style={{
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink)',
                }}
              >
                <span className="truncate">{hero.secondaryCta}</span>
                <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>
            </div>

            {renderClosedReassurance(false)}

            <p className="mt-3.5 text-xs font-semibold sm:text-sm" style={{ color: 'var(--t-ink-muted)' }}>
              {hero.trustNote}
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant D: MINIMAL-CLEAN & LIGHT-CAFE (Image-first gallery split, calm whitespace) ── */
  if (layout === 'minimal-clean') {
    return (
      <section
        id="top"
        className="w-full border-b"
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-7 px-4 py-8 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12">
          {showImage && (
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div
                className="aspect-[16/10] overflow-hidden border sm:aspect-[4/3]"
                style={{
                  borderColor: 'var(--t-line)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                }}
              >
                <img
                  src={hero.image}
                  alt={hero.imageAlt || business.name}
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>
          )}

          <div className={`order-2 lg:order-1 ${showImage ? 'lg:col-span-6' : 'lg:col-span-10'}`}>
            <div
              className="inline-flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide"
              style={{ color: 'var(--t-secondary)' }}
            >
              <span>{hero.eyebrow}</span>
              <span aria-hidden="true">·</span>
              {renderOpenStatusBadge(false)}
            </div>

            {business.logo ? renderHeroLogoLockup('default') : renderHeroWordmark(backdropMode)}
            <h1
              className="anim-hero-rise font-display mt-2.5 text-2xl font-semibold leading-[1.28] sm:text-4xl lg:text-[2.55rem]"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '60ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-2.5 max-w-xl text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '100ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3" style={{ animationDelay: '130ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-semibold transition-opacity hover:opacity-85 sm:gap-2 sm:px-7 sm:text-base"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <CtaIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 border px-3 text-[13px] font-medium transition-colors hover:opacity-80 sm:gap-2 sm:px-6 sm:text-base"
                style={{
                  borderColor: 'var(--t-line)',
                  color: 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <span className="truncate">{hero.secondaryCta}</span>
                <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>
            </div>

            {renderClosedReassurance(false)}

            <p className="mt-3.5 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
              {hero.trustNote}
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant E: EDITORIAL (Waqid dark luxury full-bleed charcoal hero) ── */
  return (
    <section
      id="top"
      className="relative w-full overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-line)',
      }}
    >
      {showImage ? (
        <>
          <img
            src={hero.image}
            alt={hero.imageAlt || business.name}
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="anim-ken-burns absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(10, 12, 17, 0.92) 0%, rgba(10, 12, 17, 0.68) 54%, rgba(10, 12, 17, 0.28) 100%)',
            }}
          />
          <div
            className="absolute inset-0 hidden md:block"
            style={{
              background:
                'linear-gradient(to left, rgba(10, 12, 17, 0.88) 0%, rgba(10, 12, 17, 0.52) 50%, rgba(10, 12, 17, 0.14) 100%)',
            }}
          />
          {showGrillAtmosphere && <EmberAtmosphere dense />}
        </>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--t-accent) 14%, transparent), transparent 55%), radial-gradient(circle at 80% 80%, color-mix(in srgb, var(--t-secondary) 16%, transparent), transparent 50%), var(--t-surface)',
          }}
        />
      )}

      <div className="relative z-10 mx-auto flex min-h-[380px] max-w-6xl flex-col justify-center px-4 py-8 sm:min-h-[430px] sm:px-6 lg:min-h-[460px] lg:py-10 lg:pb-16">
        <div
          className="max-w-2xl"
          style={{ color: showImage ? '#f5efe6' : 'var(--t-ink)' }}
        >
          <div
            className="anim-hero-rise flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm"
            style={{ color: showImage ? '#e2c99d' : 'var(--t-secondary)' }}
          >
            <span>{hero.eyebrow}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            {renderOpenStatusBadge(showImage)}
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline" style={{ color: showImage ? '#d8cec2' : 'var(--t-ink-muted)' }}>
              {business.workingHours.display}
            </span>
          </div>

          {business.logo
            ? renderHeroLogoLockup('default', showImage ? 'dark' : backdropMode)
            : renderHeroWordmark(showImage ? 'dark' : backdropMode, showGrillAtmosphere)}

          <h1
            className="anim-hero-rise font-display mt-2.5 text-2xl font-bold leading-[1.24] [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] sm:mt-3.5 sm:text-4xl lg:text-[2.75rem]"
            style={{ textWrap: 'balance', animationDelay: '60ms' }}
          >
            {hero.headline}
          </h1>

          <p
            className="anim-hero-rise mt-2.5 max-w-xl text-sm leading-relaxed [text-shadow:0_1px_12px_rgba(0,0,0,0.9)] sm:mt-3 sm:text-base"
            style={{ color: showImage ? '#f0e8dd' : 'var(--t-ink-muted)', animationDelay: '100ms' }}
          >
            {hero.subheadline}
          </p>

          <div
            className="anim-hero-rise mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            style={{ animationDelay: '130ms' }}
          >
            <button
              type="button"
              onClick={onStartOrder}
              className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-bold shadow-lg sm:gap-2 sm:px-7 sm:text-base"
              style={{
                backgroundColor: 'var(--t-accent)',
                color: 'var(--t-accent-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <CtaIcon className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              <span className="truncate">{hero.primaryCta}</span>
            </button>

            <a
              href={secondaryTarget}
              onClick={handleSecondaryClick}
              className="tactile inline-flex min-h-[48px] items-center justify-center gap-1.5 border px-3 text-[13px] font-semibold backdrop-blur-[4px] hover:opacity-90 sm:gap-2 sm:px-6 sm:text-base"
              style={{
                borderColor: showImage ? 'rgba(243,236,226,0.45)' : 'var(--t-line)',
                color: showImage ? '#f5efe6' : 'var(--t-ink)',
                backgroundColor: showImage
                  ? 'rgba(10, 12, 17, 0.56)'
                  : 'var(--t-surface)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <span className="truncate">{hero.secondaryCta}</span>
              <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            </a>
          </div>

          {renderClosedReassurance(showImage)}

          <p
            className="anim-hero-rise mt-3.5 text-xs sm:mt-4 sm:text-sm"
            style={{ color: showImage ? '#d8cec2' : 'var(--t-ink-muted)', animationDelay: '400ms' }}
          >
            {hero.trustNote}
          </p>
        </div>
      </div>
    </section>
  );
}
