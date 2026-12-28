import { useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Flame, Heart, Plus } from 'lucide-react';
import type { AppConfig, MenuItem, TemplateLayout } from '../types';
import { getFeaturedItems, getPriceMeta } from '../../js/menu.js';
import { useReveal } from '../hooks/useReveal';

interface FeaturedSectionProps {
  config: AppConfig;
  layout: TemplateLayout;
  itemQtyById: Record<string, number>;
  favorites: string[];
  onToggleFavorite: (itemId: string) => void;
  onSelectItem: (item: MenuItem) => void;
  onInspectItem: (item: MenuItem) => void;
}

function FeaturedCard({
  item,
  currency,
  qty,
  layout,
  isBooking,
  isFav,
  delayMs,
  ui,
  onToggleFavorite,
  onSelect,
  onInspect,
}: {
  item: MenuItem;
  currency: string;
  qty: number;
  layout: TemplateLayout;
  isBooking: boolean;
  isFav: boolean;
  delayMs: number;
  ui: Record<string, string>;
  onToggleFavorite: (itemId: string) => void;
  onSelect: (item: MenuItem) => void;
  onInspect: (item: MenuItem) => void;
}) {
  const [failed, setFailed] = useState(false);
  const [heartBump, setHeartBump] = useState(false);
  const priceMeta = getPriceMeta(item);
  const hasPhoto = Boolean(item.image) && !failed;
  const isStreet = layout === 'street-bold';
  const isMinimal = layout === 'minimal-clean';

  const handleFavClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartBump(true);
    onToggleFavorite(item.id);
    setTimeout(() => setHeartBump(false), 380);
  };

  return (
    <article
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
        borderRadius: 'var(--t-radius-card)',
        transitionDelay: `${delayMs}ms`,
      }}
      className={`tactile group flex w-full flex-col overflow-hidden border ${
        isStreet ? 'layout-street-card' : 'hover:-translate-y-1 hover:shadow-xl'
      }`}
    >
      {(hasPhoto || !isMinimal) && (
        <div
          className={`relative aspect-[4/3] w-full overflow-hidden ${isStreet ? 'border-b-2' : ''}`}
          style={{
            backgroundColor: 'var(--t-surface-elevated)',
            borderColor: 'var(--t-line)',
          }}
        >
          <button
            type="button"
            onClick={() => onInspect(item)}
            aria-label={`عرض تفاصيل ${item.name}`}
            className="block h-full w-full cursor-pointer border-0 bg-transparent p-0 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--t-accent)]"
          >
            {hasPhoto ? (
              <img
                src={item.image}
                alt={item.imageAlt || item.name}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                <Flame className="h-8 w-8 opacity-35" style={{ color: 'var(--t-secondary)' }} aria-hidden="true" />
                <span className="font-display text-lg font-bold opacity-85" style={{ color: 'var(--t-ink)' }}>
                  {item.name}
                </span>
              </div>
            )}
          </button>

          {/* Favorite Heart Overlay */}
          {!isBooking && (
            <button
              type="button"
              onClick={handleFavClick}
              aria-pressed={isFav}
              aria-label={isFav ? `إزالة ${item.name} من المفضلة` : `أضف ${item.name} للمفضلة`}
              className={`tactile glass-surface absolute top-2.5 left-2.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white ${
                heartBump ? 'anim-pop-bump' : ''
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}

      <div className={`flex flex-1 flex-col ${isMinimal ? 'p-6' : 'p-4 sm:p-5'}`}>
        {item.badge && (
          <span
            className={`text-xs ${isStreet ? 'font-black uppercase' : 'font-semibold'}`}
            style={{ color: isStreet ? 'var(--t-accent)' : 'var(--t-secondary)' }}
          >
            {item.badge}
          </span>
        )}
        <h3
          className={`font-display mt-1 text-xl leading-snug ${isMinimal ? 'font-medium' : 'font-bold'}`}
          style={{ color: 'var(--t-ink)' }}
        >
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="cursor-pointer border-0 bg-transparent p-0 text-start text-inherit transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
          >
            {item.name}
          </button>
        </h3>
        <button
          type="button"
          onClick={() => onInspect(item)}
          className="mt-1.5 flex-1 cursor-pointer border-0 bg-transparent p-0 text-start text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
          style={{ color: 'var(--t-ink-muted)' }}
          aria-label={`اقرأ تفاصيل ${item.name}`}
        >
          <span className="line-clamp-2">{item.desc}</span>
        </button>

        {!isBooking && (priceMeta.isStartingFrom || priceMeta.addonCount > 0) && (
          <p className="mt-2.5 text-[11px] font-medium" style={{ color: 'var(--t-secondary)' }}>
            {[
              priceMeta.sizeCount > 1 ? `${priceMeta.sizeCount} أحجام` : '',
              priceMeta.addonCount > 0 ? `+ إضافات` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        {isBooking && (item.duration || item.specialist) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: 'var(--t-secondary)' }}>
            {item.duration && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {item.duration}
              </span>
            )}
            {item.specialist && <span>{item.specialist}</span>}
          </div>
        )}

        <div
          className={`mt-4 flex items-center justify-between gap-3 pt-3 ${isStreet ? 'border-t-2' : 'border-t'}`}
          style={{ borderColor: 'var(--t-line)' }}
        >
          <div className="tabular-nums">
            {priceMeta.isStartingFrom && (
              <span className="block text-[10px] font-medium leading-none" style={{ color: 'var(--t-ink-muted)' }}>
                يبدأ من
              </span>
            )}
            <span
              className={`${isStreet ? 'text-2xl font-black' : 'text-lg font-bold'}`}
              style={{ color: 'var(--t-ink)' }}
            >
              {priceMeta.price}
            </span>{' '}
            <span className="text-xs" style={{ color: 'var(--t-ink-muted)' }}>
              {currency}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(item)}
            className={`tactile inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-4 text-sm font-bold hover:opacity-90 ${
              isStreet ? 'layout-street-btn' : ''
            }`}
            style={{
              backgroundColor:
                !isBooking && qty > 0 ? 'var(--t-surface-elevated)' : 'var(--t-accent)',
              color: !isBooking && qty > 0 ? 'var(--t-accent)' : 'var(--t-accent-ink)',
              border:
                isStreet
                  ? undefined
                  : !isBooking && qty > 0
                    ? '1px solid var(--t-accent)'
                    : '1px solid transparent',
              borderRadius: 'var(--t-radius-button)',
            }}
            aria-label={`${isBooking ? ui.bookNow || 'احجز الآن' : ui.addToOrder} ${item.name}`}
          >
            {isBooking ? (
              <Calendar className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isBooking
                ? ui.bookNow || 'احجز الآن'
                : qty > 0
                  ? `${ui.addToOrder} (${qty})`
                  : ui.addToOrder}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function FeaturedSection({
  config,
  layout,
  itemQtyById,
  favorites,
  onToggleFavorite,
  onSelectItem,
  onInspectItem,
}: FeaturedSectionProps) {
  const { ref, visible } = useReveal<HTMLElement>(0.08);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const distinctFeaturedCats = new Set(
    config.menu.items.filter((i) => i.featured && !i.soldOut).map((i) => i.categoryId)
  ).size;
  const featuredLimit = distinctFeaturedCats === 3 ? 6 : 4;
  const featured = getFeaturedItems(config.menu.items, featuredLimit);
  if (featured.length === 0) return null;
  const isBooking = config.business.mode === 'booking';
  const gridCols =
    layout === 'minimal-clean' || featured.length === 3 || featured.length === 6
      ? 'md:grid-cols-2 lg:grid-cols-3 md:gap-6'
      : featured.length === 2
        ? 'md:grid-cols-2 md:gap-6'
        : 'md:grid-cols-2 lg:grid-cols-4 md:gap-5';

  const scrollTrack = (dir: 'next' | 'prev') => {
    const el = trackRef.current;
    if (!el) return;
    // In RTL, scrolling forward (next) moves left (-scrollLeft)
    const step = Math.round(el.clientWidth * 0.78);
    el.scrollBy({ left: dir === 'next' ? -step : step, behavior: 'smooth' });
  };

  return (
    <section
      ref={ref}
      id="featured"
      className={`reveal mx-auto max-w-6xl scroll-mt-16 px-4 py-10 sm:px-6 sm:py-16 ${visible ? 'is-visible' : ''}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
            {config.ui.featuredTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--t-ink-muted)' }}>
            {config.ui.featuredSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile horizontal scroll controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => scrollTrack('prev')}
              aria-label="الصنف السابق"
              className="tactile flex h-10 w-10 cursor-pointer items-center justify-center border"
              style={{
                borderColor: 'var(--t-line)',
                backgroundColor: 'var(--t-surface)',
                color: 'var(--t-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('next')}
              aria-label="الصنف التالي"
              className="tactile flex h-10 w-10 cursor-pointer items-center justify-center border"
              style={{
                borderColor: 'var(--t-line)',
                backgroundColor: 'var(--t-surface)',
                color: 'var(--t-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="inline-flex min-h-[40px] items-center text-sm font-semibold underline underline-offset-4"
            style={{ color: 'var(--t-secondary)' }}
          >
            {config.ui.menuTitle}
          </a>
        </div>
      </div>

      {/* Horizontal snap-scroll carousel on mobile with next-card peek; full grid on md+ */}
      <div
        ref={trackRef}
        className={`no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 ${gridCols}`}
      >
        {featured.map((item, idx) => (
          <div key={item.id} className="flex w-[76vw] max-w-[285px] shrink-0 snap-start md:w-auto md:max-w-none">
            <FeaturedCard
              item={item}
              currency={config.business.currencyLabel}
              qty={itemQtyById[item.id] || 0}
              layout={layout}
              isBooking={isBooking}
              isFav={favorites.includes(item.id)}
              delayMs={idx * 65}
              ui={config.ui}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectItem}
              onInspect={onInspectItem}
            />
          </div>
        ))}
      </div>

      {featured.length > 1 && (
        <p className="mt-1 text-center text-[11px] font-medium md:hidden" style={{ color: 'var(--t-ink-muted)' }}>
          اسحب يمين وشمال لتصفح باقي الأصناف
        </p>
      )}
    </section>
  );
}
