import { Clock, ExternalLink, MapPin } from 'lucide-react';
import type { AppConfig } from '../types';
import { useReveal } from '../hooks/useReveal';
import { LiveBeacon } from './LuxuryMotion';

interface DeliverySectionProps {
  config: AppConfig;
  isOpen: boolean;
}

export function DeliverySection({ config, isOpen }: DeliverySectionProps) {
  const { delivery, business, ui } = config;
  const activeZones = (delivery.zones || []).filter((z) => z.active !== false);
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  return (
    <section
      ref={ref}
      id="delivery"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className={`reveal max-w-2xl ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
            {delivery.sectionTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--t-ink-muted)' }}>
            {delivery.sectionSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Delivery zones table & hours */}
          <div className={`reveal space-y-6 lg:col-span-6 ${visible ? 'is-visible' : ''}`} style={{ transitionDelay: '100ms' }}>
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--t-ink)' }}>
                <MapPin className="anim-map-pin h-4.5 w-4.5" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                <span>{ui.zonesTitle}</span>
              </h3>

              <div
                className="mt-3 overflow-hidden border"
                style={{
                  borderColor: 'var(--t-line)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface)',
                }}
              >
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      className="border-b text-right text-xs"
                      style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink-muted)' }}
                    >
                      <th className="px-4 py-3 font-medium">المنطقة</th>
                      <th className="px-4 py-3 font-medium">الوقت المتوقع</th>
                      <th className="px-4 py-3 font-medium">التوصيل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--t-line)' }}>
                    {activeZones.map((zone) => (
                      <tr
                        key={zone.id}
                        className="transition-colors hover:bg-[var(--t-surface-elevated)]"
                        style={{ borderColor: 'var(--t-line)' }}
                      >
                        <td className="px-4 py-3 font-semibold" style={{ color: 'var(--t-ink)' }}>
                          {zone.name}
                        </td>
                        <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--t-ink-muted)' }}>
                          {zone.eta}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums" style={{ color: 'var(--t-ink)' }}>
                          {zone.fee} {business.currencyLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-2.5 text-xs" style={{ color: 'var(--t-secondary)' }}>
                {ui.freeDeliveryUnlocked.replace('🎉', '').trim()} فوق {delivery.freeOver} {business.currencyLabel} · {ui.minOrderWarningPrefix} {delivery.minOrder} {business.currencyLabel}
              </p>
            </div>

            <div
              className="luxury-card border p-5"
              style={{
                backgroundColor: 'var(--t-surface)',
                borderColor: 'var(--t-line)',
                borderRadius: 'var(--t-radius-card)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--t-ink)' }}>
                  <Clock className="h-4.5 w-4.5" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                  <span>{ui.workingHoursTitle}</span>
                </h3>
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: isOpen ? 'var(--t-success)' : 'var(--t-danger)' }}
                >
                  <LiveBeacon isOpen={isOpen} />
                  <span>{isOpen ? ui.openNow : ui.closedNow}</span>
                </span>
              </div>
              <p className="mt-2 text-sm" style={{ color: 'var(--t-ink)' }}>
                {business.workingHours.display}
              </p>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                {business.branchAddress}
              </p>
            </div>
          </div>

          {/* Map Embed */}
          <div className={`reveal lg:col-span-6 ${visible ? 'is-visible' : ''}`} style={{ transitionDelay: '180ms' }}>
            <div
              className="luxury-card flex h-full min-h-[300px] flex-col overflow-hidden border"
              style={{
                borderColor: 'var(--t-line)',
                borderRadius: 'var(--t-radius-card)',
                backgroundColor: 'var(--t-surface)',
              }}
            >
              {delivery.mapEmbedUrl ? (
                <iframe
                  title={`${business.name} — ${business.areaHighlight}`}
                  src={delivery.mapEmbedUrl}
                  loading="lazy"
                  className="h-full min-h-[280px] w-full flex-1 border-0 dark:brightness-90 dark:contrast-95 dark:hue-rotate-180 dark:invert-[0.92]"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <MapPin className="anim-map-pin h-8 w-8" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                  <p className="mt-3 font-bold" style={{ color: 'var(--t-ink)' }}>
                    {business.areaHighlight} — {business.city}
                  </p>
                </div>
              )}

              {(delivery.mapDirectionsUrl || business.social?.mapUrl) && (
                <a
                  href={delivery.mapDirectionsUrl || business.social.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tactile flex min-h-[48px] items-center justify-center gap-2 border-t text-sm font-semibold hover:bg-[var(--t-surface-elevated)]"
                  style={{
                    borderColor: 'var(--t-line)',
                    color: 'var(--t-ink)',
                  }}
                >
                  <span>{ui.viewMap}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
