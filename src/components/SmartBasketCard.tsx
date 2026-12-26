import { ChevronLeft, Heart, MapPin, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import type { AppConfig, CartLine, DeliveryZone } from '../types';

interface SmartBasketCardProps {
  config: AppConfig;
  lines: CartLine[];
  subtotal: number;
  freeOver: number;
  isFreeDelivery: boolean;
  remainingForFreeDelivery: number;
  freeDeliveryProgress: number;
  favoriteCount: number;
  selectedZoneId: string;
  onChangeZone: (zoneId: string) => void;
  onOpenCart: () => void;
  onScrollToFavorites: () => void;
}

export function SmartBasketCard({
  config,
  lines,
  subtotal,
  freeOver,
  isFreeDelivery,
  remainingForFreeDelivery,
  freeDeliveryProgress,
  favoriteCount,
  selectedZoneId,
  onChangeZone,
  onOpenCart,
  onScrollToFavorites,
}: SmartBasketCardProps) {
  const { business, delivery, ui } = config;
  if (business.mode === 'booking') return null;

  const activeZones: DeliveryZone[] = (delivery.zones || []).filter((z) => z.active !== false);
  const currentZone = activeZones.find((z) => z.id === selectedZoneId) || activeZones[0] || null;
  const currency = business.currencyLabel;
  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);
  const previewThumbs = lines.filter((l) => l.image).slice(0, 3);

  return (
    <section
      aria-label="ملخص التوصيل والسلة السريعة"
      className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Location & Live Delivery Estimator Pill (Beefy-inspired) */}
        {activeZones.length > 0 && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 border px-4 py-3.5 ${
              totalQty > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
            }`}
            style={{
              backgroundColor: 'var(--t-surface)',
              borderColor: 'var(--t-line)',
              borderRadius: 'var(--t-radius-card)',
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--t-accent) 14%, transparent)',
                  color: 'var(--t-accent)',
                }}
              >
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <label
                  htmlFor="quick-zone-select"
                  className="block text-[11px] font-medium"
                  style={{ color: 'var(--t-ink-muted)' }}
                >
                  التوصيل إلى · {business.city}
                </label>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <select
                    id="quick-zone-select"
                    value={currentZone?.id || ''}
                    onChange={(e) => onChangeZone(e.target.value)}
                    className="min-h-[44px] cursor-pointer bg-transparent py-1 text-sm font-bold outline-none"
                    style={{ color: 'var(--t-ink)' }}
                  >
                    {activeZones.map((z) => (
                      <option
                        key={z.id}
                        value={z.id}
                        style={{ backgroundColor: 'var(--t-surface)', color: 'var(--t-ink)' }}
                      >
                        {z.name} ({z.fee} {currency} · {z.eta})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {currentZone && (
                <div
                  className="hidden items-center gap-1.5 text-xs font-semibold sm:flex"
                  style={{ color: 'var(--t-secondary)' }}
                >
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {isFreeDelivery && totalQty > 0
                      ? ui.freeLabel
                      : `${currentZone.fee} ${currency}`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentZone.eta}</span>
                </div>
              )}

              {favoriteCount > 0 && totalQty === 0 && (
                <button
                  type="button"
                  onClick={onScrollToFavorites}
                  className="tactile inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--t-line)',
                    backgroundColor: 'var(--t-bg)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <Heart className="h-3.5 w-3.5 fill-current" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                  <span className="tabular-nums">المفضلة ({favoriteCount})</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* QuickBasket-inspired Layered Active Basket Card */}
        {totalQty > 0 && (
          <div className="lg:col-span-7">
            <div
              className="smart-stack rounded-[var(--t-radius-card)]"
              style={{ borderRadius: 'var(--t-radius-card)' }}
            >
              <div
                className="relative z-10 overflow-hidden border p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  borderColor: 'color-mix(in srgb, var(--t-accent) 70%, black)',
                  color: 'var(--t-accent-ink)',
                  borderRadius: 'var(--t-radius-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold opacity-90">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>سلتك الذكية · {totalQty} صنف جاهز</span>
                    </div>

                    <div className="mt-2 flex items-center gap-3">
                      {previewThumbs.length > 0 && (
                        <div className="flex -space-x-2 space-x-reverse">
                          {previewThumbs.map((item) => (
                            <img
                              key={item.key}
                              src={item.image}
                              alt=""
                              className="h-9 w-9 rounded-full border-2 object-cover"
                              style={{ borderColor: 'var(--t-accent)' }}
                            />
                          ))}
                        </div>
                      )}
                      <div>
                        <p className="font-display text-xl font-bold leading-none tabular-nums">
                          {subtotal} {currency}
                        </p>
                        <p className="mt-1 text-xs font-medium opacity-90 tabular-nums">
                          {isFreeDelivery
                            ? ui.freeDeliveryUnlocked
                            : `${ui.freeDeliveryRemainingPrefix} ${remainingForFreeDelivery} ${currency} ${ui.freeDeliveryRemainingSuffix} (${freeOver} ${currency})`}
                        </p>
                      </div>
                    </div>

                    {/* Smooth progress track */}
                    <div
                      className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'color-mix(in srgb, var(--t-accent-ink) 20%, transparent)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${freeDeliveryProgress}%`,
                          backgroundColor: 'var(--t-accent-ink)',
                          transitionTimingFunction: 'var(--ease-spring)',
                        }}
                      />
                    </div>
                  </div>

                  {/* QuickBasket-style sliding chevron CTA */}
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="tactile inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-2 px-5 text-sm font-bold shadow-sm"
                    style={{
                      backgroundColor: 'var(--t-surface)',
                      color: 'var(--t-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>{ui.orderNow}</span>
                    <span className="flex items-center -space-x-2.5 space-x-reverse" aria-hidden="true">
                      <ChevronLeft className="anim-chevron-1 h-4 w-4" />
                      <ChevronLeft className="anim-chevron-2 h-4 w-4" />
                      <ChevronLeft className="anim-chevron-3 h-4 w-4" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
