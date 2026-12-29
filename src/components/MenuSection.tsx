import { useState } from 'react';
import { Calendar, Clock, Heart, Plus, Search, User, X } from 'lucide-react';
import type { AppConfig, MenuItem, TemplateLayout } from '../types';
import { getPriceMeta, groupMenuByCategory } from '../../js/menu.js';
import { useScrollSpy } from '../hooks/useScrollSpy';

interface MenuSectionProps {
  config: AppConfig;
  layout: TemplateLayout;
  itemQtyById: Record<string, number>;
  favorites: string[];
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: (val: boolean) => void;
  onToggleFavorite: (itemId: string) => void;
  onSelectItem: (item: MenuItem) => void;
  onInspectItem: (item: MenuItem) => void;
  highlightedItemId?: string | null;
}

function MenuCardStreet({
  item,
  currency,
  qty,
  isBooking,
  isFav,
  isHighlighted = false,
  ui,
  onToggleFavorite,
  onSelect,
  onInspect,
}: {
  item: MenuItem;
  currency: string;
  qty: number;
  isBooking: boolean;
  isFav: boolean;
  isHighlighted?: boolean;
  ui: Record<string, string>;
  onToggleFavorite: (itemId: string) => void;
  onSelect: (item: MenuItem) => void;
  onInspect: (item: MenuItem) => void;
}) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(item.image) && !failed;
  const priceMeta = getPriceMeta(item);

  return (
    <li
      data-menu-item-id={item.id}
      className={`layout-street-card tactile relative flex flex-col justify-between p-4 transition-all duration-300 sm:p-5 ${
        isHighlighted
          ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[var(--t-bg)] shadow-[0_0_28px_rgba(16,185,129,0.28)]'
          : ''
      }`}
      style={{ backgroundColor: 'var(--t-surface)' }}
    >
      {isHighlighted && (
        <span
          data-testid="menu-item-updated-badge"
          className="mb-2 inline-flex self-start items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/40"
        >
          ✓ السعر اتحدّث فوراً
        </span>
      )}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {item.badge && !item.soldOut && (
                <span
                  className="inline-block border px-2 py-0.5 text-[11px] font-black uppercase"
                  style={{
                    borderColor: 'var(--t-line)',
                    backgroundColor: 'var(--t-surface-elevated)',
                    color: 'var(--t-ink)',
                  }}
                >
                  {item.badge}
                </span>
              )}
              {!isBooking && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.id)}
                  aria-pressed={isFav}
                  aria-label={isFav ? `إزالة ${item.name} من المفضلة` : `أضف ${item.name} للمفضلة`}
                  className="tactile flex h-10 w-10 cursor-pointer items-center justify-center"
                  style={{ color: isFav ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              )}
            </div>
            <h4
              className="font-display mt-1.5 text-xl font-black leading-tight"
              style={{ color: item.soldOut ? 'var(--t-ink-muted)' : 'var(--t-ink)' }}
            >
              <button
                type="button"
                onClick={() => onInspect(item)}
                className="cursor-pointer border-0 bg-transparent p-0 text-start text-inherit hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
              >
                {item.name}
              </button>
            </h4>
          </div>
          {showPhoto && (
            <button
              type="button"
              onClick={() => onInspect(item)}
              aria-label={`عرض تفاصيل ${item.name}`}
              className="shrink-0 cursor-pointer overflow-hidden border-2 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
              style={{ borderColor: 'var(--t-line)' }}
            >
              <img
                src={item.image}
                alt={item.imageAlt || item.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className={`h-20 w-20 object-cover ${
                  item.soldOut ? 'grayscale brightness-50' : ''
                }`}
              />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onInspect(item)}
          className="mt-2 block w-full cursor-pointer border-0 bg-transparent p-0 text-start text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
          style={{ color: 'var(--t-ink-muted)' }}
          aria-label={`اقرأ تفاصيل ${item.name}`}
        >
          {item.desc}
        </button>

        {isBooking && (item.duration || item.specialist) && (
          <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold" style={{ color: 'var(--t-ink)' }}>
            {item.duration && <span>{item.duration}</span>}
            {item.specialist && <span>· {item.specialist}</span>}
          </div>
        )}
        {!item.soldOut && (priceMeta.sizeCount > 1 || priceMeta.addonCount > 0) && (
          <p className="mt-2 text-xs font-bold" style={{ color: 'var(--t-ink-muted)' }}>
            {[
              priceMeta.sizeCount > 1 ? item.sizes!.map((s) => s.label).join(' · ') : '',
              priceMeta.addonCount > 0 ? `+ إضافات` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
      </div>

      <div
        className="mt-4 flex items-center justify-between gap-3 border-t-2 pt-3"
        style={{ borderColor: 'var(--t-line)' }}
      >
        <div className="tabular-nums">
          {priceMeta.isStartingFrom && (
            <span className="block text-[10px] font-bold leading-none" style={{ color: 'var(--t-ink-muted)' }}>
              يبدأ من
            </span>
          )}
          <span className="text-2xl font-black" style={{ color: item.soldOut ? 'var(--t-ink-muted)' : 'var(--t-ink)' }}>
            {priceMeta.price}
          </span>{' '}
          <span className="text-xs font-bold" style={{ color: 'var(--t-ink-muted)' }}>
            {currency}
          </span>
        </div>

        {item.soldOut ? (
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="min-h-[40px] cursor-pointer border-2 px-3 text-xs font-black uppercase"
            style={{
              borderColor: 'var(--t-line)',
              color: 'var(--t-danger)',
              backgroundColor: 'var(--t-bg)',
            }}
          >
            {ui.soldOutLabel} · البدائل
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="layout-street-btn inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-4 text-sm font-black"
            style={{
              backgroundColor: !isBooking && qty > 0 ? 'var(--t-surface-elevated)' : 'var(--t-accent)',
              color: !isBooking && qty > 0 ? 'var(--t-ink)' : 'var(--t-accent-ink)',
            }}
            aria-label={`${isBooking ? ui.bookNow : ui.addButtonAria} ${item.name}`}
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
                  ? `${qty}`
                  : ui.addToOrder}
            </span>
          </button>
        )}
      </div>
    </li>
  );
}

function MenuDishRow({
  item,
  currency,
  qty,
  isMinimal,
  isBooking,
  isFav,
  isHighlighted = false,
  ui,
  onToggleFavorite,
  onSelect,
  onInspect,
}: {
  item: MenuItem;
  currency: string;
  qty: number;
  isMinimal: boolean;
  isBooking: boolean;
  isFav: boolean;
  isHighlighted?: boolean;
  ui: Record<string, string>;
  onToggleFavorite: (itemId: string) => void;
  onSelect: (item: MenuItem) => void;
  onInspect: (item: MenuItem) => void;
}) {
  const [failed, setFailed] = useState(false);
  const [heartBump, setHeartBump] = useState(false);
  const showPhoto = Boolean(item.image) && !failed;
  const priceMeta = getPriceMeta(item);
  const hasMultipleSizes = priceMeta.sizeCount > 1;

  const handleFav = () => {
    setHeartBump(true);
    onToggleFavorite(item.id);
    setTimeout(() => setHeartBump(false), 380);
  };

  return (
    <li
      data-menu-item-id={item.id}
      className={`group grid items-start gap-4 border-b transition-all duration-300 hover:bg-[color-mix(in_srgb,var(--t-surface)_55%,transparent)] sm:px-2 ${
        isMinimal ? 'py-7' : 'py-5'
      } ${
        isHighlighted
          ? 'rounded-2xl bg-emerald-500/[0.08] px-3 ring-2 ring-emerald-400/75 shadow-[0_0_26px_rgba(16,185,129,0.22)]'
          : ''
      }`}
      style={{
        borderColor: isHighlighted ? 'rgba(52,211,153,0.45)' : 'var(--t-line)',
        gridTemplateColumns: showPhoto ? '88px minmax(0, 1fr) auto' : 'minmax(0, 1fr) auto',
      }}
    >
      {isHighlighted && (
        <div
          data-testid="menu-item-updated-badge"
          className="col-span-full -mb-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-300"
        >
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
          <span>✓ السعر اتحدّث فوراً قدامك</span>
        </div>
      )}
      {showPhoto && (
        <button
          type="button"
          onClick={() => onInspect(item)}
          aria-label={`عرض تفاصيل ${item.name}`}
          className="relative h-[88px] w-[88px] cursor-pointer overflow-hidden border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)] sm:h-24 sm:w-24"
          style={{
            backgroundColor: 'var(--t-surface)',
            borderRadius: 'var(--t-radius-card)',
          }}
        >
          <img
            src={item.image}
            alt={item.imageAlt || item.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06] ${
              item.soldOut ? 'grayscale brightness-50' : ''
            }`}
          />
        </button>
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 sm:flex-nowrap sm:justify-start sm:gap-2.5">
          <h4
            className={`font-display text-lg leading-snug sm:text-xl ${
              isMinimal ? 'font-medium' : 'font-bold'
            }`}
            style={{ color: item.soldOut ? 'var(--t-ink-muted)' : 'var(--t-ink)' }}
          >
            <button
              type="button"
              onClick={() => onInspect(item)}
              className="cursor-pointer border-0 bg-transparent p-0 text-start text-inherit transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
            >
              {item.name}
            </button>
          </h4>
          <span className="menu-leader hidden sm:block" aria-hidden="true" />
          <span
            className="shrink-0 whitespace-nowrap text-base font-bold tabular-nums sm:text-lg"
            style={{ color: item.soldOut ? 'var(--t-ink-muted)' : 'var(--t-ink)' }}
          >
            {priceMeta.isStartingFrom && (
              <span className="me-1 text-[10px] font-medium" style={{ color: 'var(--t-ink-muted)' }}>
                يبدأ من
              </span>
            )}
            {priceMeta.price}{' '}
            <span className="text-xs font-normal" style={{ color: 'var(--t-ink-muted)' }}>
              {currency}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(item)}
          className="mt-1.5 block w-full cursor-pointer border-0 bg-transparent p-0 text-start text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)]"
          style={{ color: 'var(--t-ink-muted)' }}
          aria-label={`اقرأ تفاصيل ${item.name}`}
        >
          {item.desc}
        </button>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {item.soldOut ? (
            <button
              type="button"
              onClick={() => onInspect(item)}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold underline underline-offset-4"
              style={{ color: 'var(--t-danger)' }}
            >
              {ui.soldOutLabel} · عرض البدائل
            </button>
          ) : (
            <>
              {item.badge && (
                <span className="whitespace-nowrap font-semibold" style={{ color: 'var(--t-secondary)' }}>
                  {item.badge}
                </span>
              )}
              {isBooking && item.duration && (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--t-ink-muted)' }}>
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.duration}
                </span>
              )}
              {isBooking && item.specialist && (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--t-ink-muted)' }}>
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.specialist}
                </span>
              )}
              {hasMultipleSizes && (
                <span style={{ color: 'var(--t-ink-muted)' }}>
                  {item.sizes!.map((s) => s.label).join(' / ')}
                </span>
              )}
              {!isBooking && priceMeta.addonCount > 0 && (
                <span className="whitespace-nowrap" style={{ color: 'var(--t-secondary)' }}>
                  + إضافات
                </span>
              )}
              {!isBooking && (
                <button
                  type="button"
                  onClick={handleFav}
                  aria-pressed={isFav}
                  aria-label={isFav ? `إزالة ${item.name} من المفضلة` : `أضف ${item.name} للمفضلة`}
                  className={`tactile inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center gap-1 ${
                    heartBump ? 'anim-pop-bump' : ''
                  }`}
                  style={{ color: isFav ? 'var(--t-danger)' : 'var(--t-ink-muted)' }}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex items-center self-center">
        {item.soldOut ? (
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="tactile inline-flex min-h-[44px] cursor-pointer items-center justify-center border px-3 text-xs font-semibold hover:opacity-85"
            style={{
              borderColor: 'var(--t-line)',
              color: 'var(--t-ink-muted)',
              backgroundColor: 'var(--t-surface)',
              borderRadius: 'var(--t-radius-button)',
            }}
            aria-label={`عرض بدائل ${item.name}`}
          >
            البدائل
          </button>
        ) : isBooking ? (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border px-4 text-xs font-semibold hover:opacity-85"
            style={{
              borderColor: 'var(--t-accent)',
              backgroundColor: 'var(--t-accent)',
              color: 'var(--t-accent-ink)',
              borderRadius: 'var(--t-radius-button)',
            }}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.bookNow || 'احجز الآن'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="tactile flex h-11 w-11 cursor-pointer items-center justify-center border hover:opacity-90"
            style={{
              borderColor: qty > 0 ? 'var(--t-accent)' : 'var(--t-line)',
              backgroundColor: qty > 0 ? 'var(--t-accent)' : 'var(--t-surface)',
              color: qty > 0 ? 'var(--t-accent-ink)' : 'var(--t-ink)',
              borderRadius: 'var(--t-radius-button)',
            }}
            aria-label={`${ui.addButtonAria} ${item.name}`}
          >
            {qty > 0 ? (
              <span className="text-sm font-bold tabular-nums">{qty}</span>
            ) : (
              <Plus className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </li>
  );
}

export function MenuSection({
  config,
  layout,
  itemQtyById,
  favorites,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  onToggleFavorite,
  onSelectItem,
  onInspectItem,
  highlightedItemId = null,
}: MenuSectionProps) {
  const { menu, business, ui } = config;
  const [query, setQuery] = useState('');
  const [manualCategory, setManualCategory] = useState<string>('all');
  const [bannerErrors, setBannerErrors] = useState<Record<string, boolean>>({});
  const isStreet = layout === 'street-bold';
  const isMinimal = layout === 'minimal-clean';
  const isBooking = business.mode === 'booking';

  const categoryIds = menu.categories.map((c) => c.id);
  const [spyActiveId, setSpyActiveId] = useScrollSpy(
    categoryIds,
    !query.trim() && manualCategory === 'all' && !showFavoritesOnly,
    190
  );

  // Pick a representative thumbnail per category for Beefy/Sushi visual category chips
  const categoryThumbs = menu.categories.reduce<Record<string, string>>((acc, cat) => {
    const firstWithImg =
      menu.items.find((i) => i.categoryId === cat.id && i.image)?.image || cat.bannerImage || '';
    acc[cat.id] = firstWithImg;
    return acc;
  }, {});

  const activeFavorites = favorites.filter((id) => menu.items.some((i) => i.id === id));

  const filteredSourceItems = showFavoritesOnly
    ? menu.items.filter((i) => activeFavorites.includes(i.id))
    : menu.items;

  const grouped = groupMenuByCategory(menu.categories, filteredSourceItems, query);
  const visibleGroups =
    manualCategory === 'all' || query.trim() || showFavoritesOnly
      ? grouped
      : grouped.filter((g) => g.category.id === manualCategory);

  const handleToggleFavFilter = () => {
    const next = !showFavoritesOnly;
    onToggleFavoritesOnly(next);
    setManualCategory('all');
    if (next) {
      requestAnimationFrame(() => {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const handleTabClick = (id: string) => {
    onToggleFavoritesOnly(false);
    setManualCategory('all');
    if (id === 'all') {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setSpyActiveId(id);
    const target = document.getElementById(`menu-cat-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="menu"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className={`mx-auto px-4 sm:px-6 ${isStreet ? 'max-w-6xl' : 'max-w-4xl'}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
              {ui.menuTitle}
            </h2>
            <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--t-ink-muted)' }}>
              {ui.menuSubtitle}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--t-ink-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              aria-label={ui.searchPlaceholder}
              className={`min-h-[44px] w-full pr-10 pl-10 text-sm outline-none transition-colors focus:border-[var(--t-accent)] ${
                isStreet ? 'border-2 font-semibold' : 'border'
              }`}
              style={{
                backgroundColor: 'var(--t-surface)',
                borderColor: 'var(--t-line)',
                color: 'var(--t-ink)',
                borderRadius: 'var(--t-radius-input)',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="tactile absolute left-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center"
                style={{ color: 'var(--t-ink-muted)' }}
                aria-label={ui.clearSearch}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Visual Category Chips with Scroll Spy (Sushi & Beefy inspired) */}
        <div
          className={`no-scrollbar glass-surface sticky top-14 z-20 mt-6 flex items-center gap-2.5 overflow-x-auto py-2.5 ${
            isStreet ? 'border-y-2' : 'border-b'
          }`}
          style={{
            backgroundColor: 'color-mix(in srgb, var(--t-bg) 90%, transparent)',
            borderColor: 'var(--t-line)',
          }}
          role="tablist"
          aria-label={ui.menuTitle}
        >
          {menu.categories.map((cat) => {
            const isActive = !query.trim() && !showFavoritesOnly && spyActiveId === cat.id;
            const thumb = categoryThumbs[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(cat.id)}
                className={`tactile inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border px-3.5 text-sm ${
                  isActive ? 'font-bold shadow-sm' : 'font-medium'
                }`}
                style={{
                  borderColor: isActive ? 'var(--t-accent)' : 'var(--t-line)',
                  backgroundColor: isActive ? 'var(--t-accent)' : 'var(--t-surface)',
                  color: isActive ? 'var(--t-accent-ink)' : 'var(--t-ink)',
                  borderRadius: isStreet ? '0px' : '9999px',
                }}
              >
                {thumb && (
                  <img
                    src={thumb}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={`h-6 w-6 object-cover ${isStreet ? '' : 'rounded-full'}`}
                  />
                )}
                <span>{cat.name}</span>
              </button>
            );
          })}

          {!isBooking && activeFavorites.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={showFavoritesOnly}
              onClick={handleToggleFavFilter}
              className="tactile inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border px-3.5 text-sm font-semibold"
              style={{
                borderColor: showFavoritesOnly ? 'var(--t-danger)' : 'var(--t-line)',
                backgroundColor: showFavoritesOnly ? 'var(--t-danger)' : 'var(--t-surface)',
                color: showFavoritesOnly ? '#fff' : 'var(--t-ink)',
                borderRadius: isStreet ? '0px' : '9999px',
              }}
            >
              <Heart className={`h-3.5 w-3.5 ${showFavoritesOnly ? 'fill-current' : ''}`} aria-hidden="true" />
              <span className="tabular-nums">المفضلة ({activeFavorites.length})</span>
            </button>
          )}
        </div>

        {/* Visual inline banner when Favorites filter is active so users always understand what they are viewing */}
        {showFavoritesOnly && (
          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-sm"
            style={{
              backgroundColor: 'var(--t-surface)',
              borderColor: 'color-mix(in srgb, var(--t-danger) 40%, var(--t-line))',
              borderRadius: isStreet ? '0px' : 'var(--t-radius-card)',
            }}
          >
            <span className="inline-flex items-center gap-2 font-bold" style={{ color: 'var(--t-ink)' }}>
              <Heart className="h-4 w-4 fill-current" style={{ color: 'var(--t-danger)' }} aria-hidden="true" />
              <span>أصنافك المفضلة ({activeFavorites.length})</span>
            </span>
            <button
              type="button"
              onClick={() => onToggleFavoritesOnly(false)}
              className="cursor-pointer text-xs font-bold underline underline-offset-4"
              style={{ color: 'var(--t-accent)' }}
            >
              عرض كل المنيو
            </button>
          </div>
        )}

        {visibleGroups.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-bold" style={{ color: 'var(--t-ink)' }}>
              {showFavoritesOnly ? 'لسه ما حفظتش أي صنف في المفضلة' : ui.noSearchResults}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setManualCategory('all');
                onToggleFavoritesOnly(false);
              }}
              className="tactile mt-4 inline-flex min-h-[44px] cursor-pointer items-center border px-5 text-sm font-semibold"
              style={{
                borderColor: 'var(--t-line)',
                color: 'var(--t-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              {ui.clearSearch}
            </button>
          </div>
        ) : (
          <div className="mt-2 space-y-12">
            {visibleGroups.map(({ category, items }) => (
              <div
                key={category.id}
                id={`menu-cat-${category.id}`}
                className="scroll-mt-32 pt-6"
              >
                <div className={`pb-3 ${isStreet ? 'border-b-2' : 'border-b'}`} style={{ borderColor: 'var(--t-line)' }}>
                  <h3 className="font-display text-2xl font-bold" style={{ color: 'var(--t-ink)' }}>
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="mt-1 text-sm" style={{ color: 'var(--t-ink-muted)' }}>
                      {category.description}
                    </p>
                  )}
                </div>

                {(() => {
                  const normHero = (config.hero?.image || '').replace(/^\/+/, '');
                  const normBanner = (category.bannerImage || '').replace(/^\/+/, '');
                  const isRepeatedSingleBanner =
                    config.menu.categories.length === 1 && normBanner && normBanner === normHero;
                  if (!category.bannerImage || bannerErrors[category.id] || isRepeatedSingleBanner) {
                    return null;
                  }
                  return (
                    <div
                      className={`mt-5 overflow-hidden ${isStreet ? 'layout-street-card' : ''}`}
                      style={{ borderRadius: 'var(--t-radius-card)' }}
                    >
                      <img
                        src={category.bannerImage}
                        alt={category.bannerAlt || category.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBannerErrors((prev) => ({ ...prev, [category.id]: true }))
                        }
                        className="h-48 w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-64"
                      />
                    </div>
                  );
                })()}

                {isStreet ? (
                  <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2">
                    {items.map((item: MenuItem) => (
                      <MenuCardStreet
                        key={item.id}
                        item={item}
                        currency={business.currencyLabel}
                        qty={itemQtyById[item.id] || 0}
                        isBooking={isBooking}
                        isFav={favorites.includes(item.id)}
                        isHighlighted={highlightedItemId === item.id}
                        ui={ui}
                        onToggleFavorite={onToggleFavorite}
                        onSelect={onSelectItem}
                        onInspect={onInspectItem}
                      />
                    ))}
                  </ul>
                ) : (
                  <ul className="m-0 list-none p-0">
                    {items.map((item: MenuItem) => (
                      <MenuDishRow
                        key={item.id}
                        item={item}
                        currency={business.currencyLabel}
                        qty={itemQtyById[item.id] || 0}
                        isMinimal={isMinimal}
                        isBooking={isBooking}
                        isFav={favorites.includes(item.id)}
                        isHighlighted={highlightedItemId === item.id}
                        ui={ui}
                        onToggleFavorite={onToggleFavorite}
                        onSelect={onSelectItem}
                        onInspect={onInspectItem}
                      />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
