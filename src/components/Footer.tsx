import { useEffect, useState } from 'react';
import { Calendar, LayoutGrid, ShoppingBag } from 'lucide-react';
import type { AppConfig } from '../types';
import { PWAInstallButton } from './PwaHelpers';
import { useReveal } from '../hooks/useReveal';
import { BrandEmblemFlame, EmberAtmosphere, OrnamentalDivider } from './LuxuryMotion';
import { scrollToTarget } from '../utils/navigation';
import type { SmhHubTab } from './SmhControlHub';
import { BrandLogoMark } from './BrandLogoMark';

export type { SampleKey } from '../config/smhCatalog';

interface FooterProps {
  config: AppConfig;
  activePreset: string;
  backdropMode?: 'dark' | 'light';
  showGrillAtmosphere?: boolean;
  availableSections: Set<string>;
  onStartOrder: () => void;
  onOpenSmhHub: (tab?: SmhHubTab) => void;
}

export function Footer({
  config,
  activePreset,
  backdropMode = 'dark',
  showGrillAtmosphere: showGrillProp,
  availableSections,
  onStartOrder,
  onOpenSmhHub,
}: FooterProps) {
  const { business, ctaBanner, ui } = config;
  const [ctaImgFailed, setCtaImgFailed] = useState(false);
  const { ref: ctaRef, visible: ctaVisible } = useReveal<HTMLElement>(0.15);

  useEffect(() => {
    setCtaImgFailed(false);
  }, [ctaBanner.image]);

  const showCtaImg = Boolean(ctaBanner.image) && !ctaImgFailed;
  const isBooking = business.mode === 'booking';
  const showGrillAtmosphere = showGrillProp ?? (activePreset === 'dark-grill' && !isBooking);
  const CtaIcon = isBooking ? Calendar : ShoppingBag;

  const quickLinks = [
    { id: 'featured', label: ui.featuredTitle },
    { id: 'menu', label: ui.navMenu },
    { id: 'offers', label: ui.navOffers },
    { id: 'reviews', label: ui.navReviews },
    { id: 'delivery', label: ui.navDelivery },
  ].filter((link) => link.label && availableSections.has(link.id));

  return (
    <>
      {/* Closing CTA Banner */}
      <section
        ref={ctaRef}
        className="relative overflow-hidden border-t"
        style={{
          borderColor: 'var(--t-line)',
          backgroundColor: 'var(--t-bg)',
        }}
      >
        {showCtaImg && (
          <>
            <img
              src={ctaBanner.image}
              alt={ctaBanner.imageAlt || ctaBanner.headline}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setCtaImgFailed(true)}
              className="anim-ken-burns absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, color-mix(in srgb, var(--t-bg) 93%, transparent), color-mix(in srgb, var(--t-bg) 70%, transparent))',
              }}
            />
            {showGrillAtmosphere && <EmberAtmosphere />}
          </>
        )}

        <div
          className={`reveal relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 py-14 text-center sm:px-6 sm:py-20 ${
            ctaVisible ? 'is-visible' : ''
          }`}
          style={{ color: showCtaImg && backdropMode === 'dark' ? '#f5efe6' : 'var(--t-ink)' }}
        >
          <OrnamentalDivider className="mb-5 w-full" />
          <h2 className="font-display text-3xl font-bold leading-snug sm:text-4xl" style={{ textWrap: 'balance' }}>
            {ctaBanner.headline}
          </h2>
          <p
            className="mt-3 max-w-xl text-base leading-relaxed"
            style={{ color: showCtaImg && backdropMode === 'dark' ? '#dfd5c9' : 'var(--t-ink-muted)' }}
          >
            {ctaBanner.subheadline}
          </p>
          <button
            type="button"
            onClick={onStartOrder}
            className="tactile btn-sheen mt-7 inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 px-8 text-base font-bold shadow-lg"
            style={{
              backgroundColor: 'var(--t-accent)',
              color: 'var(--t-accent-ink)',
              borderRadius: 'var(--t-radius-button)',
            }}
          >
            <CtaIcon className="h-5 w-5" aria-hidden="true" />
            <span>{ctaBanner.buttonText}</span>
          </button>
        </div>
      </section>

      {/* Clean Customer-Facing Footer */}
      <footer
        className="border-t pb-24 pt-12 sm:pb-14"
        style={{
          backgroundColor: 'var(--t-surface)',
          borderColor: 'var(--t-line)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              {business.logo ? (
                <div className="flex flex-col items-start gap-2.5">
                  <BrandLogoMark
                    src={business.logo}
                    alt={business.name}
                    surface={business.logoSurface}
                    backdropMode={backdropMode}
                    size="footer"
                  />
                  <div className="flex flex-col">
                    <span className="font-display text-base font-bold leading-tight" style={{ color: 'var(--t-ink)' }}>
                      {business.name}
                    </span>
                    {business.latinName && (
                      <span
                        className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                        style={{ color: 'var(--t-secondary)' }}
                      >
                        {business.latinName}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  {showGrillAtmosphere && <BrandEmblemFlame immediate className="h-7 w-7" />}
                  <div className="flex flex-col">
                    <span className="font-display text-2xl font-bold leading-tight" style={{ color: 'var(--t-ink)' }}>
                      {business.name}
                    </span>
                    {business.latinName && (
                      <span
                        className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                        style={{ color: 'var(--t-secondary)' }}
                      >
                        {business.latinName}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                {business.description}
              </p>
              {business.badgeNote && (
                <p className="mt-3 text-xs" style={{ color: 'var(--t-secondary)' }}>
                  {business.badgeNote}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <PWAInstallButton label={ui.installApp} />
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                روابط سريعة
              </h3>
              <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--t-ink-muted)' }}>
                {quickLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(`#${link.id}`);
                      }}
                      className="inline-flex min-h-[36px] items-center hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                مواعيد العمل والتواصل
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                {business.city}
                <br />
                {business.workingHours.display}
              </p>
              <p
                dir="ltr"
                className="mt-2 text-right text-sm font-semibold tabular-nums"
                style={{ color: 'var(--t-ink)' }}
              >
                {business.phoneDisplay}
              </p>
            </div>
          </div>

          <div
            className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs"
            style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink-muted)' }}
          >
            <p>
              {business.name} · {business.businessType} · {business.city}
            </p>
            <button
              type="button"
              onClick={() => onOpenSmhHub('showcase')}
              className="tactile inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-semibold transition-opacity hover:opacity-100 opacity-85"
              style={{
                borderColor: 'var(--t-line)',
                backgroundColor: 'var(--t-bg)',
                color: 'var(--t-ink-muted)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <LayoutGrid className="h-3.5 w-3.5" style={{ color: 'var(--t-secondary)' }} aria-hidden="true" />
              <span>من تنفيذ SMH · لوحة العرض والتحكم</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
