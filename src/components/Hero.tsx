import { useEffect, useState } from 'react';
import { ArrowDown, Calendar, ShoppingBag, Sparkles } from 'lucide-react';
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
}

export function Hero({
  config,
  layout,
  activePreset = '',
  isOpen,
  showGrillAtmosphere = false,
  availableSections,
  onStartOrder,
}: HeroProps) {
  const { business, hero, ui, seo } = config;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.image]);

  const showImage = Boolean(hero.image) && !imgFailed;
  const isBooking = business.mode === 'booking';
  const CtaIcon = isBooking ? Calendar : ShoppingBag;
  const backdropMode: 'dark' | 'light' =
    config.theme?.presets?.[activePreset]?.mode === 'light' ? 'light' : 'dark';
  const renderHeroLogoLockup = (variant: 'default' | 'street' = 'default', heroBackdrop: 'dark' | 'light' = backdropMode) => {
    if (!business.logo) return null;
    return (
      <div className="anim-hero-rise mt-3.5 flex flex-wrap items-center gap-3 sm:mt-4" style={{ animationDelay: '70ms' }}>
        <BrandLogoMark
          src={business.logo}
          alt={business.name}
          surface={business.logoSurface}
          backdropMode={heroBackdrop}
          size="hero"
          variant={variant}
          dataTestId="preview-hero-logo"
        />
        <div className="flex flex-col justify-center">
          <span
            className="font-display text-lg font-bold leading-tight sm:text-xl"
            style={{ color: heroBackdrop === 'dark' && showImage ? '#f6f1ea' : 'var(--t-ink)' }}
          >
            {business.name}
          </span>
          {(business.latinName || business.establishedYear) && (
            <span
              className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: heroBackdrop === 'dark' && showImage ? '#d6b67c' : 'var(--t-secondary)' }}
            >
              {business.establishedYear ? `منذ ${business.establishedYear}` : business.latinName}
            </span>
          )}
        </div>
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
              <span className="inline-flex items-center gap-1.5" style={{ color: isOpen ? 'var(--t-success)' : 'var(--t-danger)' }}>
                <LiveBeacon isOpen={isOpen} />
                <span>{isOpen ? ui.openNow : ui.closedNow}</span>
              </span>
            </div>

            {business.logo ? (
              renderHeroLogoLockup('default')
            ) : (
              <div className="anim-hero-rise mt-4 flex flex-wrap items-center gap-3">
                <span className="font-display text-4xl font-bold sm:text-6xl" style={{ color: 'var(--t-ink)' }}>
                  {business.name}
                </span>
                {business.establishedYear && (
                  <span className="text-xs font-semibold tracking-wider" style={{ color: 'var(--t-secondary)' }}>
                    منذ {business.establishedYear}
                  </span>
                )}
              </div>
            )}

            <h1
              className="anim-hero-rise font-display mt-3 text-2xl font-bold leading-[1.3] sm:text-4xl lg:text-[2.65rem]"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '100ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-3 max-w-xl text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '180ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: '260ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-7 text-sm font-bold shadow-md sm:flex-none sm:text-base"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <CtaIcon className="h-4.5 w-4.5" aria-hidden="true" />
                <span>{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="tactile inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-6 text-sm font-semibold sm:flex-none sm:text-base"
                style={{
                  borderColor: 'var(--t-line)',
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <span>{hero.secondaryCta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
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
                <span className="inline-flex items-center gap-1" style={{ color: isOpen ? 'var(--t-success)' : 'var(--t-danger)' }}>
                  <LiveBeacon isOpen={isOpen} />
                  <span>{isOpen ? ui.openNow : ui.closedNow}</span>
                </span>
              </div>

              {business.logo && renderHeroLogoLockup('default')}
              <h1
                className={`anim-hero-rise font-display text-3xl font-bold leading-[1.25] sm:text-4xl lg:text-5xl ${
                  business.logo ? 'mt-3' : 'mt-3'
                }`}
                style={{ color: 'var(--t-ink)', textWrap: 'balance' }}
              >
                {hero.headline}
              </h1>

              <p
                className="anim-hero-rise mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--t-ink-muted)', animationDelay: '100ms' }}
              >
                {hero.subheadline}
              </p>

              <div className="anim-hero-rise mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: '180ms' }}>
                <button
                  type="button"
                  onClick={onStartOrder}
                  className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-7 text-sm font-bold sm:flex-none"
                  style={{
                    backgroundColor: 'var(--t-accent)',
                    color: 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <CtaIcon className="h-4 w-4" aria-hidden="true" />
                  <span>{hero.primaryCta}</span>
                </button>

                <a
                  href={secondaryTarget}
                  onClick={handleSecondaryClick}
                  className="tactile inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-6 text-sm font-semibold sm:flex-none"
                  style={{
                    borderColor: 'var(--t-line)',
                    backgroundColor: 'var(--t-bg)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <span>{hero.secondaryCta}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-4 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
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
              <span className="inline-flex items-center gap-1.5" style={{ color: isOpen ? 'var(--t-success)' : 'var(--t-danger)' }}>
                <LiveBeacon isOpen={isOpen} />
                <span>{isOpen ? ui.openNow : ui.closedNow}</span>
              </span>
            </div>

            {business.logo ? (
              renderHeroLogoLockup('street')
            ) : (
              <div className="anim-hero-rise mt-4 flex flex-wrap items-center gap-3" style={{ animationDelay: '70ms' }}>
                <span
                  className="font-display text-4xl font-black leading-none sm:text-7xl"
                  style={{ color: 'var(--t-accent)' }}
                >
                  {business.name}
                </span>
                {business.latinName && (
                  <span
                    className="text-xs font-black tracking-[0.2em] uppercase"
                    style={{ color: 'var(--t-ink)' }}
                  >
                    {business.latinName}
                  </span>
                )}
              </div>
            )}

            <h1
              className="anim-hero-rise font-display mt-3 text-2xl font-black leading-[1.15] sm:text-5xl"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '140ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-3 max-w-xl text-sm font-medium leading-relaxed sm:text-lg"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '220ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: '300ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="layout-street-btn btn-sheen btn-sheen-intro inline-flex min-h-[50px] flex-1 cursor-pointer items-center justify-center gap-2 px-7 text-base font-black sm:flex-none"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                }}
              >
                <CtaIcon className="h-5 w-5" aria-hidden="true" />
                <span>{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="layout-street-btn inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 px-6 text-base font-extrabold sm:flex-none"
                style={{
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink)',
                }}
              >
                <span>{hero.secondaryCta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs font-semibold sm:text-sm" style={{ color: 'var(--t-ink-muted)' }}>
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
              <span className="inline-flex items-center gap-1.5" style={{ color: isOpen ? 'var(--t-success)' : 'var(--t-danger)' }}>
                <LiveBeacon isOpen={isOpen} />
                <span>{isOpen ? ui.openNow : ui.closedNow}</span>
              </span>
            </div>

            {business.logo && renderHeroLogoLockup('default')}
            <h1
              className="anim-hero-rise font-display mt-3 text-3xl font-medium leading-[1.28] sm:text-5xl"
              style={{ color: 'var(--t-ink)', textWrap: 'balance', animationDelay: '100ms' }}
            >
              {hero.headline}
            </h1>

            <p
              className="anim-hero-rise mt-3 max-w-xl text-sm leading-relaxed sm:text-lg"
              style={{ color: 'var(--t-ink-muted)', animationDelay: '180ms' }}
            >
              {hero.subheadline}
            </p>

            <div className="anim-hero-rise mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: '260ms' }}>
              <button
                type="button"
                onClick={onStartOrder}
                className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-7 text-sm font-semibold transition-opacity hover:opacity-85 sm:flex-none"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <CtaIcon className="h-4 w-4" aria-hidden="true" />
                <span>{hero.primaryCta}</span>
              </button>

              <a
                href={secondaryTarget}
                onClick={handleSecondaryClick}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-6 text-sm font-medium transition-colors hover:opacity-80 sm:flex-none"
                style={{
                  borderColor: 'var(--t-line)',
                  color: 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <span>{hero.secondaryCta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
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
                'linear-gradient(to top, color-mix(in srgb, var(--t-bg) 94%, transparent) 0%, color-mix(in srgb, var(--t-bg) 72%, transparent) 54%, color-mix(in srgb, var(--t-bg) 28%, transparent) 100%)',
            }}
          />
          <div
            className="absolute inset-0 hidden md:block"
            style={{
              background:
                'linear-gradient(to left, color-mix(in srgb, var(--t-bg) 88%, transparent) 0%, color-mix(in srgb, var(--t-bg) 50%, transparent) 50%, color-mix(in srgb, var(--t-bg) 10%, transparent) 100%)',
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

      <div className="relative z-10 mx-auto flex min-h-[410px] max-w-6xl flex-col justify-end px-4 py-8 sm:min-h-[470px] sm:px-6 lg:min-h-[490px] lg:py-11">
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
            <span
              className="inline-flex items-center gap-1.5 font-semibold"
              style={{
                color: isOpen
                  ? showImage
                    ? '#7ae09c'
                    : 'var(--t-success)'
                  : showImage
                    ? '#f59c8c'
                    : 'var(--t-danger)',
              }}
            >
              <LiveBeacon isOpen={isOpen} />
              <span>{isOpen ? ui.openNow : ui.closedNow}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline" style={{ color: showImage ? '#d8cec2' : 'var(--t-ink-muted)' }}>
              {business.workingHours.display}
            </span>
          </div>

          {business.logo ? (
            renderHeroLogoLockup('default', showImage ? 'dark' : backdropMode)
          ) : (
            <div
              className="anim-hero-rise mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-2 sm:mt-4"
              style={{ animationDelay: '90ms' }}
            >
              {showGrillAtmosphere && !isBooking && <BrandEmblemFlame immediate className="h-8 w-8 sm:h-11 sm:w-11" />}
              <span className="font-display text-4xl font-bold leading-none [text-shadow:0_2px_16px_rgba(0,0,0,0.85)] sm:text-6xl">
                {business.name}
              </span>
              {business.latinName && (
                <span
                  className="text-xs font-semibold tracking-[0.22em] uppercase"
                  style={{ color: showImage ? '#d6b67c' : 'var(--t-secondary)' }}
                >
                  {business.latinName}
                </span>
              )}
            </div>
          )}

          <h1
            className="anim-hero-rise font-display mt-3.5 text-2xl font-bold leading-[1.24] [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] sm:mt-5 sm:text-4xl lg:text-5xl"
            style={{ textWrap: 'balance', animationDelay: '160ms' }}
          >
            {hero.headline}
          </h1>

          <p
            className="anim-hero-rise mt-3 max-w-xl text-sm leading-relaxed [text-shadow:0_1px_12px_rgba(0,0,0,0.9)] sm:mt-4 sm:text-lg"
            style={{ color: showImage ? '#f0e8dd' : 'var(--t-ink-muted)', animationDelay: '240ms' }}
          >
            {hero.subheadline}
          </p>

          <div
            className="anim-hero-rise mt-6 flex flex-wrap items-center gap-3 sm:mt-8"
            style={{ animationDelay: '320ms' }}
          >
            <button
              type="button"
              onClick={onStartOrder}
              className="tactile btn-sheen btn-sheen-intro inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-6 text-sm font-bold shadow-lg sm:flex-none sm:px-7 sm:text-base"
              style={{
                backgroundColor: 'var(--t-accent)',
                color: 'var(--t-accent-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <CtaIcon className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{hero.primaryCta}</span>
            </button>

            <a
              href={secondaryTarget}
              onClick={handleSecondaryClick}
              className="tactile inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-5 text-sm font-semibold backdrop-blur-[4px] hover:opacity-90 sm:flex-none sm:px-6 sm:text-base"
              style={{
                borderColor: showImage ? 'rgba(243,236,226,0.42)' : 'var(--t-line)',
                color: showImage ? '#f5efe6' : 'var(--t-ink)',
                backgroundColor: showImage
                  ? 'color-mix(in srgb, var(--t-bg) 45%, transparent)'
                  : 'var(--t-surface)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <span>{hero.secondaryCta}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <p
            className="anim-hero-rise mt-4 text-xs sm:mt-5 sm:text-sm"
            style={{ color: showImage ? '#c8beb2' : 'var(--t-ink-muted)', animationDelay: '400ms' }}
          >
            {hero.trustNote}
          </p>
        </div>
      </div>
    </section>
  );
}
