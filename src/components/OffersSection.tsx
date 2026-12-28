import { useEffect, useState } from 'react';
import { Check, Copy, Plus } from 'lucide-react';
import type { AppConfig, OfferCombo, TemplateLayout } from '../types';
import { copyTextSafely } from '../../js/whatsapp.js';
import { useReveal } from '../hooks/useReveal';
import { OrnamentalDivider } from './LuxuryMotion';

interface OffersSectionProps {
  config: AppConfig;
  layout?: TemplateLayout;
  onAddCombo: (combo: OfferCombo) => void;
}

export function OffersSection({ config, layout = 'editorial', onAddCombo }: OffersSectionProps) {
  const { offers, business, ui } = config;
  const [copied, setCopied] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [comboErrors, setComboErrors] = useState<Record<string, boolean>>({});
  const { ref, visible } = useReveal<HTMLElement>(0.08);
  const isStreet = layout === 'street-bold';

  useEffect(() => {
    setBannerError(false);
    setComboErrors({});
  }, [offers?.promoBanner?.image, offers?.combos]);

  if (!offers?.combos?.length && !offers?.promoBanner) return null;

  const handleCopyCode = async (code: string) => {
    const ok = await copyTextSafely(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const banner = offers.promoBanner;
  const showBannerImg = Boolean(banner?.image) && !bannerError;

  return (
    <section
      ref={ref}
      id="offers"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className={`reveal max-w-2xl ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
            {offers.sectionTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--t-ink-muted)' }}>
            {offers.sectionSubtitle}
          </p>
        </div>

        {/* Mid-page promotional banner */}
        {banner && (
          <div
            className={`promo-glow-frame reveal relative mt-7 overflow-hidden border ${
              visible ? 'is-visible' : ''
            } ${isStreet ? 'layout-street-card' : ''}`}
            style={{
              borderColor: 'color-mix(in srgb, var(--t-secondary) 45%, var(--t-line))',
              borderRadius: 'var(--t-radius-card)',
              backgroundColor: 'var(--t-surface-elevated)',
              transitionDelay: '90ms',
            }}
          >
            {showBannerImg && (
              <>
                <img
                  src={banner.image}
                  alt={banner.imageAlt || banner.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to left, rgba(11,10,9,0.9) 0%, rgba(11,10,9,0.68) 60%, rgba(11,10,9,0.45) 100%)',
                  }}
                />
              </>
            )}

            <div
              className="relative z-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10"
              style={{ color: showBannerImg ? '#f5efe6' : 'var(--t-ink)' }}
            >
              <div className="max-w-xl">
                <p
                  className="text-xs font-semibold"
                  style={{ color: showBannerImg ? '#e2c99d' : 'var(--t-secondary)' }}
                >
                  {banner.eyebrow}
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-bold sm:text-3xl">
                  {banner.title}
                </h3>
                <p
                  className="mt-2 text-sm leading-relaxed sm:text-base"
                  style={{ color: showBannerImg ? '#dcd3c7' : 'var(--t-ink-muted)' }}
                >
                  {banner.desc}
                </p>
              </div>

              {banner.code && (
                <button
                  type="button"
                  onClick={() => handleCopyCode(banner.code)}
                  className={`tactile btn-sheen inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2.5 border px-6 text-sm font-bold tracking-wide hover:opacity-95 ${
                    isStreet ? 'layout-street-btn' : ''
                  } ${copied ? 'anim-pop-bump' : ''}`}
                  style={{
                    borderColor: isStreet ? 'var(--t-line)' : 'var(--t-accent)',
                    backgroundColor: copied ? 'var(--t-success)' : 'var(--t-accent)',
                    color: copied ? '#ffffff' : 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <span className="tabular-nums">{banner.code}</span>
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{ui.copiedCode}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{ui.copyCode}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Combo Cards (horizontal snap-scroll on mobile when multiple combos) */}
        {offers.combos?.length > 0 && (
          <div
            className={
              offers.combos.length > 1
                ? 'no-scrollbar -mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0'
                : 'mt-7 grid grid-cols-1 gap-6 md:grid-cols-2'
            }
          >
            {offers.combos.map((combo, idx) => {
              const showPhoto = Boolean(combo.image) && !comboErrors[combo.id];
              return (
                <article
                  key={combo.id}
                  className={`group luxury-card reveal flex flex-col overflow-hidden border sm:flex-row ${
                    offers.combos.length > 1 ? 'w-[84vw] max-w-[360px] shrink-0 snap-start md:w-auto md:max-w-none' : ''
                  } ${visible ? 'is-visible' : ''} ${isStreet ? 'layout-street-card' : ''}`}
                  style={{
                    backgroundColor: 'var(--t-bg)',
                    borderColor: 'var(--t-line)',
                    borderRadius: 'var(--t-radius-card)',
                    transitionDelay: `${160 + idx * 100}ms`,
                  }}
                >
                  {showPhoto && (
                    <div className="aspect-[16/10] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-44">
                      <img
                        src={combo.image}
                        alt={combo.imageAlt || combo.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setComboErrors((prev) => ({ ...prev, [combo.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    {(combo.badge || (combo.originalPrice && combo.originalPrice > combo.price)) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {combo.badge && (
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--t-accent)' }}
                          >
                            {combo.badge}
                          </span>
                        )}
                        {combo.originalPrice && combo.originalPrice > combo.price && (
                          <span
                            className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold tabular-nums"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--t-success) 14%, transparent)',
                              color: 'var(--t-success)',
                              borderRadius: 'var(--t-radius-tab)',
                            }}
                          >
                            وفّر {Math.round(((combo.originalPrice - combo.price) / combo.originalPrice) * 100)}%
                          </span>
                        )}
                      </div>
                    )}
                    <h3 className="font-display mt-1 text-xl font-bold" style={{ color: 'var(--t-ink)' }}>
                      {combo.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                      {combo.desc}
                    </p>
                    {combo.itemsIncluded && combo.itemsIncluded.length > 0 && (
                      <p className="mt-2.5 text-xs" style={{ color: 'var(--t-secondary)' }}>
                        {combo.itemsIncluded.join(' · ')}
                      </p>
                    )}

                    <div
                      className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                      style={{ borderColor: 'var(--t-line)' }}
                    >
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-xl font-bold" style={{ color: 'var(--t-ink)' }}>
                          {combo.price} {business.currencyLabel}
                        </span>
                        {combo.originalPrice && combo.originalPrice > combo.price && (
                          <span
                            className="text-sm line-through"
                            style={{ color: 'var(--t-ink-muted)' }}
                          >
                            {combo.originalPrice} {business.currencyLabel}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddCombo(combo)}
                        className="tactile btn-sheen inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-4 text-sm font-bold hover:opacity-95"
                        style={{
                          backgroundColor: 'var(--t-accent)',
                          color: 'var(--t-accent-ink)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>{ui.addCombo}</span>
                      </button>
                    </div>
                    {combo.expiresNote && (
                      <p className="mt-2 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
                        {combo.expiresNote}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {offers.combos && offers.combos.length > 1 && (
          <p className="mt-2 text-center text-[11px] font-medium md:hidden" style={{ color: 'var(--t-ink-muted)' }}>
            اسحب يمين وشمال لتصفح باقي العروض
          </p>
        )}

        <OrnamentalDivider className="mt-12" />
      </div>
    </section>
  );
}
