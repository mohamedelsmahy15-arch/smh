import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Flame,
  Heart,
  Minus,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { AppConfig, MenuAddon, MenuItem, MenuSize, TemplateLayout } from '../types';
import {
  calculateItemUnitPrice,
  getAlternativeItems,
  getComplementaryItems,
  getPriceMeta,
  itemNeedsModal,
} from '../../js/menu.js';

interface ItemOptionsModalProps {
  config: AppConfig;
  item: MenuItem | null;
  layout?: TemplateLayout;
  favorites: string[];
  onToggleFavorite: (itemId: string) => void;
  onQuickAddRelated: (related: MenuItem) => void;
  onSelectRelated: (related: MenuItem) => void;
  onClose: () => void;
  onConfirm: (payload: {
    item: MenuItem;
    size: MenuSize | null;
    addons: MenuAddon[];
    note: string;
    qty: number;
  }) => void;
}

export function ItemOptionsModal({
  config,
  item,
  layout = 'editorial',
  favorites,
  onToggleFavorite,
  onQuickAddRelated,
  onSelectRelated,
  onClose,
  onConfirm,
}: ItemOptionsModalProps) {
  const { ui, business, menu } = config;
  const currency = business.currencyLabel;
  const isStreet = layout === 'street-bold';
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const [selectedSize, setSelectedSize] = useState<MenuSize | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<MenuAddon[]>([]);
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const [heartBump, setHeartBump] = useState(false);
  const [addedFeedbackIds, setAddedFeedbackIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!item) return;
    setSelectedSize(item.sizes && item.sizes.length > 0 ? item.sizes[0] : null);
    setSelectedAddons([]);
    setNote('');
    setQty(1);
    setImgFailed(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [item?.id]);

  // Clear temporary inline feedback when closing the modal completely
  useEffect(() => {
    if (!item) setAddedFeedbackIds({});
  }, [item]);

  // Escape dismissal + background scroll lock while overlay is open
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  const relatedItems = useMemo(() => {
    if (!item || item.soldOut) return [];
    return getComplementaryItems(menu.items || [], item, 3);
  }, [item?.id, item?.soldOut, item?.categoryId, menu.items]);

  const alternativeItems = useMemo(() => {
    if (!item || !item.soldOut) return [];
    return getAlternativeItems(menu.items || [], item, 3);
  }, [item?.id, item?.soldOut, item?.categoryId, menu.items]);

  if (!item) return null;

  const isFav = favorites.includes(item.id);
  const isSoldOut = Boolean(item.soldOut);
  const hasPhoto = Boolean(item.image) && !imgFailed;
  const hasSizes = Array.isArray(item.sizes) && item.sizes.length > 0;
  const hasAddons = Array.isArray(item.addons) && item.addons.length > 0;
  const useSplitDesktop = !isStreet && hasPhoto;
  const unitPrice = calculateItemUnitPrice(item, selectedSize, selectedAddons);
  const totalPrice = unitPrice * qty;
  const previewFootnote =
    business.badgeNote || 'عرض تجريبي — الأسعار والصور للمعاينة فقط';

  const toggleAddon = (addon: MenuAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleHeart = () => {
    setHeartBump(true);
    onToggleFavorite(item.id);
    setTimeout(() => setHeartBump(false), 380);
  };

  const handleRelatedAction = (rel: MenuItem) => {
    if (itemNeedsModal(rel)) {
      onSelectRelated(rel);
      return;
    }
    onQuickAddRelated(rel);
    setAddedFeedbackIds((prev) => ({ ...prev, [rel.id]: true }));
    setTimeout(() => {
      setAddedFeedbackIds((prev) => {
        const next = { ...prev };
        delete next[rel.id];
        return next;
      });
    }, 1800);
  };

  const handleConfirm = () => {
    if (isSoldOut) return;
    if (hasSizes && !selectedSize) return;
    onConfirm({ item, size: selectedSize, addons: selectedAddons, note, qty });
    onClose();
  };

  return (
    <div
      className="anim-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`anim-sheet-up flex max-h-[92vh] w-full flex-col overflow-hidden shadow-2xl ${
          useSplitDesktop
            ? 'max-w-lg sm:grid sm:max-h-[84vh] sm:max-w-3xl sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] sm:grid-rows-[minmax(0,1fr)]'
            : 'max-w-lg sm:max-h-[88vh]'
        } ${isStreet ? 'border-2' : 'border'}`}
        style={{
          backgroundColor: 'var(--t-surface)',
          borderColor: 'var(--t-line)',
          borderTopLeftRadius: isStreet ? '0px' : 'max(var(--t-radius-card), 22px)',
          borderTopRightRadius: isStreet ? '0px' : 'max(var(--t-radius-card), 22px)',
          borderBottomLeftRadius: isStreet ? '0px' : 'var(--t-radius-card)',
          borderBottomRightRadius: isStreet ? '0px' : 'var(--t-radius-card)',
        }}
      >
        {/* Photo Column (full-height split panel on desktop editorial; 16/10 top header on mobile) */}
        {hasPhoto ? (
          <div
            className={`relative w-full shrink-0 overflow-hidden ${
              useSplitDesktop ? 'aspect-[16/10] sm:aspect-auto sm:min-h-[420px]' : 'aspect-[16/10]'
            }`}
            style={{ backgroundColor: 'var(--t-surface-elevated)' }}
          >
            {/* Mobile grab handle */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-1/2 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-white/55 sm:hidden"
            />
            <img
              src={item.image}
              alt={item.imageAlt || item.name}
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${
                useSplitDesktop ? 'sm:absolute sm:inset-0' : ''
              } ${isSoldOut ? 'grayscale brightness-50' : ''}`}
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-20"
              style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)' }}
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.58), transparent)' }}
            />
            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/75"
                aria-label={ui.modalClose}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleHeart}
                aria-pressed={isFav}
                aria-label={isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                className={`tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/75 ${
                  heartBump ? 'anim-pop-bump' : ''
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${isFav ? 'fill-red-500 text-red-500' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
            {(isSoldOut || item.badge) && (
              <span
                className="absolute right-4 bottom-3.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-md"
                style={{
                  backgroundColor: isSoldOut ? 'var(--t-danger)' : 'var(--t-accent)',
                  color: isSoldOut ? '#fff' : 'var(--t-accent-ink)',
                }}
              >
                {isSoldOut ? ui.soldOutLabel : item.badge}
              </span>
            )}
          </div>
        ) : null}

        {/* Details & Sticky CTA Column */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {!hasPhoto && (
            <div
              className="flex items-center justify-between gap-4 border-b px-5 pt-4 pb-3"
              style={{ borderColor: 'var(--t-line)' }}
            >
              <div className="min-w-0">
                {(isSoldOut || item.badge) && (
                  <span
                    className="text-xs font-bold"
                    style={{ color: isSoldOut ? 'var(--t-danger)' : 'var(--t-secondary)' }}
                  >
                    {isSoldOut ? ui.soldOutLabel : item.badge}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleHeart}
                  aria-pressed={isFav}
                  aria-label={isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                  className={`tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border ${
                    heartBump ? 'anim-pop-bump' : ''
                  }`}
                  style={{ borderColor: 'var(--t-line)', color: isFav ? 'var(--t-danger)' : 'var(--t-ink)' }}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border"
                  style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink)' }}
                  aria-label={ui.modalClose}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Scrollable Body */}
          <div ref={scrollBodyRef} className="flex-1 overflow-y-auto">
            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3
                    id="item-modal-title"
                    className="font-display text-2xl font-bold leading-snug"
                    style={{ color: 'var(--t-ink)' }}
                  >
                    {item.name}
                  </h3>
                  {!isSoldOut && (
                    <span className="shrink-0 text-xl font-bold tabular-nums" style={{ color: 'var(--t-accent)' }}>
                      {unitPrice}{' '}
                      <span className="text-xs font-medium" style={{ color: 'var(--t-ink-muted)' }}>
                        {currency}
                      </span>
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                  {item.desc}
                </p>
                {!isSoldOut && selectedSize && (
                  <p className="mt-1.5 text-xs font-medium" style={{ color: 'var(--t-secondary)' }}>
                    السعر الموضح للحجم المختار: {selectedSize.label}
                  </p>
                )}
              </div>

              {isSoldOut ? (
                <div className="space-y-4">
                  <div
                    className="border p-4 text-sm leading-relaxed"
                    style={{
                      backgroundColor: 'var(--t-bg)',
                      borderColor: 'color-mix(in srgb, var(--t-danger) 40%, var(--t-line))',
                      borderRadius: 'var(--t-radius-input)',
                      color: 'var(--t-ink)',
                    }}
                  >
                    <p className="font-bold" style={{ color: 'var(--t-danger)' }}>
                      غير متوفر حالياً
                    </p>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                      تقدر تحفظ الصنف في المفضلة للرجوع له لاحقاً، أو تختار بديلاً متاحاً من نفس المذاق.
                    </p>
                  </div>

                  {alternativeItems.length > 0 && (
                    <div>
                      <p className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                        بدائل متاحة الآن
                      </p>
                      <div className="mt-3 space-y-2.5">
                        {alternativeItems.map((alt) => {
                          const altMeta = getPriceMeta(alt);
                          return (
                            <button
                              key={alt.id}
                              type="button"
                              onClick={() => onSelectRelated(alt)}
                              className={`tactile flex w-full cursor-pointer items-center gap-3 p-2.5 text-start ${
                                isStreet ? 'border-2' : 'border'
                              }`}
                              style={{
                                backgroundColor: 'var(--t-bg)',
                                borderColor: 'var(--t-line)',
                                borderRadius: isStreet ? '0px' : 'var(--t-radius-input)',
                                color: 'var(--t-ink)',
                              }}
                            >
                              {alt.image && (
                                <img
                                  src={alt.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className={`h-14 w-14 shrink-0 object-cover ${isStreet ? '' : 'rounded-lg'}`}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold">{alt.name}</p>
                                <p className="mt-0.5 text-xs font-semibold tabular-nums" style={{ color: 'var(--t-secondary)' }}>
                                  {altMeta.isStartingFrom ? `يبدأ من ${altMeta.price}` : altMeta.price} {currency}
                                </p>
                              </div>
                              <ChevronLeft className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {hasSizes && (
                    <div>
                      <p className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                        {ui.requiredSizeLabel}
                      </p>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {item.sizes!.map((size, idx) => {
                          const active = selectedSize?.id === size.id;
                          const spanFull =
                            item.sizes!.length % 2 === 1 && idx === item.sizes!.length - 1;
                          return (
                            <button
                              key={size.id}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              aria-pressed={active}
                              className={`tactile flex min-h-[48px] cursor-pointer items-center justify-between border px-3.5 text-sm ${
                                spanFull ? 'sm:col-span-2' : ''
                              }`}
                              style={{
                                borderColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                                backgroundColor: active
                                  ? 'color-mix(in srgb, var(--t-accent) 13%, var(--t-bg))'
                                  : 'var(--t-bg)',
                                color: 'var(--t-ink)',
                                borderRadius: 'var(--t-radius-input)',
                              }}
                            >
                              <span className="flex items-center gap-2 font-semibold">
                                <span
                                  className="flex h-4 w-4 items-center justify-center rounded-full border"
                                  style={{
                                    borderColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                                    backgroundColor: active ? 'var(--t-accent)' : 'transparent',
                                    color: 'var(--t-accent-ink)',
                                  }}
                                >
                                  {active && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                                </span>
                                {size.label}
                              </span>
                              <span className="font-bold tabular-nums">
                                {size.price} {currency}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {hasAddons && (
                    <div>
                      <p className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                        {ui.addonsLabel}
                      </p>
                      <div className="mt-2.5 space-y-2">
                        {item.addons!.map((addon) => {
                          const checked = selectedAddons.some((a) => a.id === addon.id);
                          const isSpicy = /حار|فلفل|شطة|سبايسي/.test(addon.label);
                          return (
                            <label
                              key={addon.id}
                              className={`tactile flex min-h-[54px] cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${
                                isStreet ? 'border-2' : 'border'
                              }`}
                              style={{
                                borderColor: checked ? 'var(--t-accent)' : 'var(--t-line)',
                                backgroundColor: checked
                                  ? 'color-mix(in srgb, var(--t-accent) 10%, var(--t-bg))'
                                  : 'var(--t-bg)',
                                color: 'var(--t-ink)',
                                borderRadius: isStreet ? '0px' : 'var(--t-radius-input)',
                              }}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleAddon(addon)}
                                  className="peer sr-only"
                                />
                                <span
                                  aria-hidden="true"
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--t-accent)] ${
                                    isStreet ? '' : 'rounded-md'
                                  }`}
                                  style={{
                                    borderColor: checked ? 'var(--t-accent)' : 'color-mix(in srgb, var(--t-ink-muted) 55%, var(--t-line))',
                                    backgroundColor: checked ? 'var(--t-accent)' : 'var(--t-surface)',
                                    color: 'var(--t-accent-ink)',
                                  }}
                                >
                                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                </span>
                                {addon.image ? (
                                  <img
                                    src={addon.image}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className={`h-10 w-10 shrink-0 border object-cover ${
                                      isStreet ? '' : 'rounded-lg'
                                    }`}
                                    style={{ borderColor: 'var(--t-line)' }}
                                  />
                                ) : (
                                  <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                                      isStreet ? '' : 'rounded-lg'
                                    }`}
                                    style={{
                                      borderColor: 'var(--t-line)',
                                      backgroundColor: 'var(--t-surface)',
                                      color: isSpicy ? 'var(--t-danger)' : 'var(--t-secondary)',
                                    }}
                                    aria-hidden="true"
                                  >
                                    {isSpicy ? (
                                      <Flame className="h-4 w-4" />
                                    ) : (
                                      <SlidersHorizontal className="h-4 w-4" />
                                    )}
                                  </span>
                                )}
                                <span className="truncate font-semibold">{addon.label}</span>
                              </span>
                              <span
                                className="shrink-0 text-xs font-bold tabular-nums"
                                style={{
                                  color: addon.price > 0 ? 'var(--t-accent)' : 'var(--t-success)',
                                }}
                              >
                                {addon.price > 0 ? `+${addon.price} ${currency}` : ui.freeLabel}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="item-note-field"
                      className="block text-sm font-bold"
                      style={{ color: 'var(--t-ink)' }}
                    >
                      {ui.modalNoteLabel}
                    </label>
                    <input
                      id="item-note-field"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={ui.itemNotePlaceholder}
                      className="mt-2 min-h-[46px] w-full border px-4 text-sm outline-none transition-colors focus:border-[var(--t-accent)]"
                      style={{
                        backgroundColor: 'var(--t-bg)',
                        borderColor: 'var(--t-line)',
                        color: 'var(--t-ink)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    />
                  </div>

                  {/* Smart Cross-Sell Strip: never silently adds sizes[0]; confirms simple adds inline */}
                  {relatedItems.length > 0 && (
                    <div className="border-t pt-4" style={{ borderColor: 'var(--t-line)' }}>
                      <p className="text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                        كمّل سفرتك بـ
                      </p>
                      <div className="no-scrollbar mt-2.5 flex gap-2.5 overflow-x-auto pb-1">
                        {relatedItems.map((rel) => {
                          const relMeta = getPriceMeta(rel);
                          const needsChoice = itemNeedsModal(rel);
                          const justAdded = Boolean(addedFeedbackIds[rel.id]);
                          return (
                            <div
                              key={rel.id}
                              className={`flex w-52 shrink-0 items-center justify-between gap-2 p-2 ${
                                isStreet ? 'border-2' : 'border'
                              }`}
                              style={{
                                backgroundColor: 'var(--t-bg)',
                                borderColor: justAdded ? 'var(--t-success)' : 'var(--t-line)',
                                borderRadius: isStreet ? '0px' : 'var(--t-radius-input)',
                              }}
                            >
                              {rel.image && (
                                <img
                                  src={rel.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className={`h-11 w-11 shrink-0 object-cover ${isStreet ? '' : 'rounded-lg'}`}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold" style={{ color: 'var(--t-ink)' }}>
                                  {rel.name}
                                </p>
                                <p
                                  className="mt-0.5 text-[11px] font-semibold tabular-nums"
                                  style={{ color: justAdded ? 'var(--t-success)' : 'var(--t-secondary)' }}
                                >
                                  {justAdded
                                    ? 'اتضاف للسلة ✓'
                                    : relMeta.isStartingFrom
                                      ? `يبدأ من ${relMeta.price} ${currency}`
                                      : `${relMeta.price} ${currency}`}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRelatedAction(rel)}
                                aria-label={
                                  needsChoice
                                    ? `اختر خيارات ${rel.name}`
                                    : `${ui.addToOrder} ${rel.name}`
                                }
                                className={`tactile flex h-9 shrink-0 cursor-pointer items-center justify-center border ${
                                  needsChoice ? 'px-2.5 text-[11px] font-bold' : 'w-9'
                                } ${isStreet ? 'layout-street-btn' : ''}`}
                                style={{
                                  backgroundColor: justAdded
                                    ? 'var(--t-success)'
                                    : 'var(--t-surface)',
                                  borderColor: justAdded
                                    ? 'var(--t-success)'
                                    : 'var(--t-line)',
                                  color: justAdded ? '#fff' : 'var(--t-ink)',
                                  borderRadius: isStreet ? '0px' : 'var(--t-radius-button)',
                                }}
                              >
                                {justAdded ? (
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                ) : needsChoice ? (
                                  <span>اختر</span>
                                ) : (
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <p
                className="border-t pt-3 text-center text-[11px] leading-relaxed"
                style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink-muted)' }}
              >
                {previewFootnote}
              </p>
            </div>
          </div>

          {/* Sticky Footer */}
          <div
            className="flex shrink-0 items-center gap-3 border-t p-4 sm:px-6 sm:py-4"
            style={{
              borderColor: 'var(--t-line)',
              backgroundColor: 'var(--t-bg)',
              paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
            }}
          >
            {isSoldOut ? (
              <>
                <button
                  type="button"
                  onClick={handleHeart}
                  className="tactile inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 border px-4 text-sm font-bold"
                  style={{
                    borderColor: isFav ? 'var(--t-danger)' : 'var(--t-line)',
                    backgroundColor: 'var(--t-surface)',
                    color: isFav ? 'var(--t-danger)' : 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{isFav ? 'محفوظ في المفضلة' : 'حفظ في المفضلة'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="tactile inline-flex min-h-[48px] cursor-pointer items-center justify-center px-5 text-sm font-bold"
                  style={{
                    backgroundColor: 'var(--t-accent)',
                    color: 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  رجوع للمنيو
                </button>
              </>
            ) : (
              <>
                <div
                  className="inline-flex items-center border"
                  style={{
                    borderColor: 'var(--t-line)',
                    backgroundColor: 'var(--t-surface)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="tactile flex h-12 w-11 cursor-pointer items-center justify-center"
                    style={{ color: 'var(--t-ink)' }}
                    aria-label="تقليل الكمية"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    className="min-w-[28px] text-center text-sm font-bold tabular-nums"
                    style={{ color: 'var(--t-ink)' }}
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="tactile flex h-12 w-11 cursor-pointer items-center justify-center"
                    style={{ color: 'var(--t-ink)' }}
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="tactile flex min-h-[48px] flex-1 cursor-pointer items-center justify-between px-5 text-sm font-bold shadow-sm hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--t-accent)',
                    color: 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <span>{ui.addToOrder}</span>
                  <span className="font-extrabold tabular-nums">
                    {totalPrice} {currency}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
