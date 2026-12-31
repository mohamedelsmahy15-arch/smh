import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  StickyNote,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { AppConfig, CartLine, CheckoutForm, MenuItem, TemplateLayout } from '../types';
import { calculateCartTotals, evaluatePromoCode } from '../../js/cart.js';
import { getPriceMeta, itemNeedsModal } from '../../js/menu.js';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  copyTextSafely,
  isValidEgyptianMobile,
} from '../../js/whatsapp.js';
import { trackEvent } from '../../js/tracking.js';

interface CartDrawerProps {
  isOpen: boolean;
  config: AppConfig;
  layout?: TemplateLayout;
  lines: CartLine[];
  form: CheckoutForm;
  appliedPromo: string;
  hasSavedInfo: boolean;
  utm: Record<string, string>;
  onClose: () => void;
  onUpdateQty: (lineKey: string, delta: number) => void;
  onUpdateNote: (lineKey: string, note: string) => void;
  onRemoveLine: (lineKey: string) => void;
  onUpdateForm: (patch: Partial<CheckoutForm>) => void;
  onClearSavedInfo: () => void;
  onApplyPromo: (code: string) => void;
  onQuickAdd: (item: MenuItem) => void;
  onCustomizeItem?: (item: MenuItem) => void;
}

function paymentIcon(label: string) {
  if (/انستا|إنستا|محفظ|فودافون|تحويل/i.test(label)) return <Smartphone className="h-4 w-4" aria-hidden="true" />;
  if (/فيزا|بطاق|كارت/i.test(label)) return <CreditCard className="h-4 w-4" aria-hidden="true" />;
  return <Banknote className="h-4 w-4" aria-hidden="true" />;
}

export function CartDrawer({
  isOpen,
  config,
  layout = 'editorial',
  lines,
  form,
  appliedPromo,
  hasSavedInfo,
  utm,
  onClose,
  onUpdateQty,
  onUpdateNote,
  onRemoveLine,
  onUpdateForm,
  onClearSavedInfo,
  onApplyPromo,
  onQuickAdd,
  onCustomizeItem,
}: CartDrawerProps) {
  const { business, delivery, offers, ui } = config;
  const currency = business.currencyLabel;
  const isStreet = layout === 'street-bold';
  const isMinimal = layout === 'minimal-clean';

  const [step, setStep] = useState<'cart' | 'details' | 'review'>('cart');
  const [isDraftPreview, setIsDraftPreview] = useState(false);
  const [promoInput, setPromoInput] = useState(appliedPromo || '');
  const [promoError, setPromoError] = useState<string>('');
  const [openNoteKey, setOpenNoteKey] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    setStep('cart');
    setIsDraftPreview(false);
    setErrors({});
    setPromoError('');
    setPromoInput(appliedPromo || '');
  }, [business.name]);

  useEffect(() => {
    if (lines.length === 0 && step !== 'cart') setStep('cart');
  }, [lines.length, step]);

  // Lock background scroll while drawer is open and support Escape dismissal
  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activePromos = (offers?.promoCodes || []).filter((p) => p && p.active !== false);
  const totals = calculateCartTotals(lines, {
    deliveryConfig: delivery,
    mode: form.mode,
    zoneId: form.zoneId,
    promoCode: appliedPromo,
    promoCodes: offers?.promoCodes || [],
  });

  const activeZones = (delivery.zones || []).filter((z) => z.active !== false);
  const selectedPayment = (delivery.paymentMethods || []).find((pm) => pm.id === form.payment);
  const selectedZone = totals.zone;

  const applyPromoCodeValue = (rawCode: string) => {
    const res = evaluatePromoCode(rawCode, offers?.promoCodes || [], totals.subtotal);
    if (res.reason === 'empty') {
      onApplyPromo('');
      setPromoError('');
      return;
    }
    if (res.reason === 'invalid') {
      setPromoError(ui.promoInvalid);
      return;
    }
    if (res.reason === 'minOrder' && res.promo) {
      const remaining = Math.max(0, Number(res.promo.minOrder || 0) - totals.subtotal);
      setPromoError(`${ui.promoMinErrorPrefix} ${res.promo.minOrder} ${currency} (باقي ${remaining} ${currency})`);
      return;
    }
    const clean = rawCode.trim().toUpperCase();
    setPromoInput(clean);
    setPromoError('');
    onApplyPromo(clean);
  };

  const handleRemovePromo = () => {
    setPromoInput('');
    setPromoError('');
    onApplyPromo('');
  };

  // Suggest one active promo code user hasn't applied yet
  const suggestedPromo = !appliedPromo
    ? activePromos.find((p) => totals.subtotal >= Number(p.minOrder || 0)) || activePromos[0] || null
    : null;

  // Live promo feedback derived strictly from current subtotal (never stale!)
  const livePromoStatus = (() => {
    if (appliedPromo) {
      if (totals.promoResult.valid) {
        return {
          tone: 'success' as const,
          text: `${ui.promoAppliedPrefix} ${totals.discount} ${currency} (${appliedPromo})`,
        };
      }
      if (totals.promoResult.reason === 'minOrder' && totals.promoResult.promo) {
        const min = Number(totals.promoResult.promo.minOrder || 0);
        const remaining = Math.max(0, min - totals.subtotal);
        return {
          tone: 'danger' as const,
          text: `تم إيقاف كود ${appliedPromo} مؤقتاً: الحد الأدنى ${min} ${currency} (أضف ${remaining} ${currency} لإعادة التفعيل)`,
        };
      }
    }
    if (promoError) {
      return { tone: 'danger' as const, text: promoError };
    }
    return null;
  })();

  const handleSuggestionAction = (item: MenuItem) => {
    if (itemNeedsModal(item) && onCustomizeItem) {
      onCustomizeItem(item);
      return;
    }
    onQuickAdd(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.id ? null : prev));
    }, 1600);
  };

  const handleGoToDetails = () => {
    if (!totals.meetsMinOrder) return;
    trackEvent('InitiateCheckout', {
      currency: business.currency || 'EGP',
      value: totals.total,
      num_items: totals.itemCount,
    });
    setStep('details');
  };

  const validateDetails = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = ui.nameError;
    if (!isValidEgyptianMobile(form.phone)) next.phone = ui.phoneError;
    if (form.mode === 'delivery') {
      if (activeZones.length > 0 && !form.zoneId) next.zoneId = ui.areaError;
      if (form.address.trim().length < 6) next.address = ui.addressError;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleReviewOrder = () => {
    if (validateDetails()) {
      setIsDraftPreview(false);
      setStep('review');
    }
  };

  const handleSkipToPreview = () => {
    setErrors({});
    setIsDraftPreview(true);
    setStep('review');
  };

  const previewForm: CheckoutForm = isDraftPreview
    ? {
        ...form,
        name: form.name.trim() || 'اسم العميل (معاينة)',
        phone: form.phone.trim() || '010XXXXXXXX',
        address:
          form.mode === 'delivery'
            ? form.address.trim() || 'العنوان (يتأكد على واتساب)'
            : form.address,
      }
    : form;

  const isInstaPaySelected = /انستا|إنستا|instapay/i.test(
    `${selectedPayment?.id || ''} ${selectedPayment?.label || ''}`
  );

  const waMessage =
    step === 'review'
      ? buildWhatsAppOrderMessage({ config, lines, totals, form: previewForm, utm })
      : '';
  const waHref =
    step === 'review' && !isDraftPreview ? buildWhatsAppUrl(business.whatsapp, waMessage) : '#';

  const handleWhatsAppSend = () => {
    trackEvent('WhatsAppClick', {
      currency: business.currency || 'EGP',
      value: totals.total,
      num_items: totals.itemCount,
      zone: totals.zone?.name || form.mode,
      utm_source: utm.utm_source || 'direct',
    });
  };

  const handleCopyOrder = async () => {
    const ok = await copyTextSafely(waMessage);
    if (ok) {
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 2200);
    }
  };

  const inCartIds = new Set(lines.map((l) => l.id));
  const availableItems = (config.menu.items || []).filter((i) => !i.soldOut);
  const itemCategoryMap = new Map(availableItems.map((i) => [i.id, i.categoryId]));
  const inCartCategories = new Set(
    lines
      .map((l) => itemCategoryMap.get(l.id))
      .filter((catId): catId is string => Boolean(catId))
  );
  const addonPattern = /طحينة|كاتشب|تومية|ثومية|بيبسي|مشروب|كول سلو|بطاطس|فرايز|سلطة|عيش|صوص|كرواسون|أرز صيادية|شوربة|حلقات بصل|إضافة|مخلل/;
  // Smart upsell ranking: same-category quick add-ons/dips/drinks first, then affordable simple items
  const upsellSuggestions = [...availableItems.filter((i) => !inCartIds.has(i.id))]
    .sort((a, b) => {
      const aSameCat = inCartCategories.has(a.categoryId) ? 1 : 0;
      const bSameCat = inCartCategories.has(b.categoryId) ? 1 : 0;
      const aIsAddon = addonPattern.test(`${a.name} ${a.badge || ''}`) || a.price <= 65 ? 1 : 0;
      const bIsAddon = addonPattern.test(`${b.name} ${b.badge || ''}`) || b.price <= 65 ? 1 : 0;
      const aScore = aIsAddon * 4 + aSameCat * 2 + (itemNeedsModal(a) ? 0 : 1);
      const bScore = bIsAddon * 4 + bSameCat * 2 + (itemNeedsModal(b) ? 0 : 1);
      if (bScore !== aScore) return bScore - aScore;
      return a.price - b.price;
    })
    .slice(0, 4);

  const emptySuggestions = availableItems.slice(0, 3);

  const borderCls = isStreet ? 'border-2' : 'border';
  const radiusCard = isStreet ? '0px' : 'var(--t-radius-card)';
  const radiusInput = isStreet ? '0px' : 'var(--t-radius-input)';
  const radiusBtn = isStreet ? '0px' : 'var(--t-radius-button)';
  const thumbRadius = isStreet ? '' : isMinimal ? 'rounded-xl' : 'rounded-lg';

  const formatSuggestionAction = (item: MenuItem) => {
    const needsModal = itemNeedsModal(item) && Boolean(onCustomizeItem);
    const isAdded = recentlyAddedId === item.id;
    return { needsModal, isAdded };
  };

  const previewTimeLabel = new Date().toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className="anim-fade-in fixed inset-0 z-50 flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label={ui.cartLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`anim-drawer-rtl flex h-full w-full max-w-lg flex-col shadow-2xl ${
          isStreet ? 'border-r-4' : 'border-r'
        }`}
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
        }}
      >
        {/* Header + Clickable Step Indicator */}
        <div
          className={`${isStreet ? 'border-b-2' : 'border-b'} px-5 py-4`}
          style={{
            backgroundColor: 'var(--t-surface)',
            borderColor: 'var(--t-line)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center ${thumbRadius}`}
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--t-accent) 14%, transparent)',
                  color: 'var(--t-accent)',
                }}
                aria-hidden="true"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2
                  className={`font-display text-2xl leading-snug ${isStreet ? 'font-black' : 'font-bold'}`}
                  style={{ color: 'var(--t-ink)' }}
                >
                  {step === 'cart'
                    ? ui.stepCart
                    : step === 'details'
                      ? ui.stepDetails
                      : ui.stepReview}
                </h2>
                {lines.length > 0 && (
                  <p className="mt-0.5 text-[11px] font-medium tabular-nums" style={{ color: 'var(--t-ink-muted)' }}>
                    {totals.itemCount} {totals.itemCount === 1 ? 'صنف' : 'أصناف'} · {totals.total} {currency}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`tactile flex h-10 w-10 cursor-pointer items-center justify-center ${borderCls} ${
                isStreet ? 'layout-street-btn' : ''
              }`}
              style={{
                borderColor: 'var(--t-line)',
                color: 'var(--t-ink)',
                borderRadius: radiusBtn,
              }}
              aria-label={ui.modalClose}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {lines.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-semibold">
              {([
                { id: 'cart', label: ui.stepCart },
                { id: 'details', label: ui.stepDetails },
                { id: 'review', label: ui.stepReview },
              ] as const).map((s, idx) => {
                const currentIdx = step === 'cart' ? 0 : step === 'details' ? 1 : 2;
                const active = idx <= currentIdx;
                const canJump = idx <= currentIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setStep(s.id)}
                    aria-current={idx === currentIdx ? 'step' : undefined}
                    className={`space-y-1.5 text-right ${canJump ? 'cursor-pointer' : 'cursor-default opacity-70'}`}
                  >
                    <div
                      className={isStreet ? 'h-2' : 'h-1.5 rounded-full'}
                      style={{
                        backgroundColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                      }}
                    />
                    <span style={{ color: active ? 'var(--t-ink)' : 'var(--t-ink-muted)' }}>
                      {idx + 1}. {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {lines.length === 0 ? (
            <div className="py-8 text-center">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center ${borderCls} ${thumbRadius}`}
                style={{
                  borderColor: 'var(--t-line)',
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-accent)',
                }}
              >
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="font-display mt-4 text-2xl font-bold" style={{ color: 'var(--t-ink)' }}>
                {ui.cartEmptyTitle}
              </p>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                {ui.cartEmptyText}
              </p>

              {emptySuggestions.length > 0 && (
                <div className="mt-7 space-y-2.5 text-right">
                  <p className="text-xs font-bold" style={{ color: 'var(--t-ink-muted)' }}>
                    ابدأ بالأكثر طلباً:
                  </p>
                  {emptySuggestions.map((item) => {
                    const priceMeta = getPriceMeta(item);
                    const { needsModal, isAdded } = formatSuggestionAction(item);
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-3 p-2.5 ${borderCls}`}
                        style={{
                          backgroundColor: 'var(--t-surface)',
                          borderColor: 'var(--t-line)',
                          borderRadius: radiusCard,
                        }}
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className={`h-14 w-14 shrink-0 object-cover ${thumbRadius}`}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold tabular-nums" style={{ color: 'var(--t-secondary)' }}>
                            {priceMeta.isStartingFrom ? `يبدأ من ${priceMeta.price}` : priceMeta.price} {currency}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSuggestionAction(item)}
                          aria-label={
                            needsModal
                              ? `اختر تفاصيل ${item.name}`
                              : `${ui.addToOrder} ${item.name}`
                          }
                          className={`tactile flex h-10 shrink-0 cursor-pointer items-center justify-center px-3.5 text-xs font-bold ${
                            needsModal ? 'border' : ''
                          } ${isStreet ? 'layout-street-btn' : ''}`}
                          style={{
                            backgroundColor: isAdded
                              ? 'var(--t-success)'
                              : needsModal
                                ? 'var(--t-bg)'
                                : 'var(--t-accent)',
                            borderColor: needsModal ? 'var(--t-accent)' : 'transparent',
                            color: isAdded
                              ? '#fff'
                              : needsModal
                                ? 'var(--t-accent)'
                                : 'var(--t-accent-ink)',
                            borderRadius: radiusBtn,
                          }}
                        >
                          {isAdded ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              اتضاف
                            </span>
                          ) : needsModal ? (
                            'اختر'
                          ) : (
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className={`tactile mt-6 inline-flex min-h-[48px] cursor-pointer items-center justify-center px-6 text-sm font-bold ${
                  isStreet ? 'layout-street-btn' : ''
                }`}
                style={{
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink)',
                  border: `${isStreet ? '2px' : '1px'} solid var(--t-line)`,
                  borderRadius: radiusBtn,
                }}
              >
                {ui.browseMenu}
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              {/* Free Delivery Progress Bar */}
              <div
                className={`${borderCls} p-4`}
                style={{
                  backgroundColor: 'var(--t-surface)',
                  borderColor: totals.isFreeDelivery ? 'var(--t-success)' : 'var(--t-line)',
                  borderRadius: radiusCard,
                }}
              >
                <div className="flex items-center gap-2">
                  {totals.isFreeDelivery ? (
                    <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--t-success)' }} aria-hidden="true" />
                  ) : (
                    <Truck className="h-4 w-4 shrink-0" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                  )}
                  <p
                    className="text-sm font-bold tabular-nums"
                    style={{ color: totals.isFreeDelivery ? 'var(--t-success)' : 'var(--t-ink)' }}
                  >
                    {totals.isFreeDelivery
                      ? ui.freeDeliveryUnlocked
                      : `${ui.freeDeliveryRemainingPrefix} ${totals.remainingForFreeDelivery} ${currency} ${ui.freeDeliveryRemainingSuffix}`}
                  </p>
                </div>
                <div
                  className="mt-2.5 h-2 w-full overflow-hidden"
                  style={{
                    backgroundColor: 'var(--t-line)',
                    borderRadius: isStreet ? '0px' : '9999px',
                  }}
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${totals.freeDeliveryProgress}%`,
                      backgroundColor: totals.isFreeDelivery
                        ? 'var(--t-success)'
                        : 'var(--t-accent)',
                    }}
                  />
                </div>
              </div>

              {/* Cart Items with visible saved notes */}
              <ul className="space-y-3">
                {lines.map((line) => (
                  <li
                    key={line.key}
                    className={`${borderCls} p-3.5`}
                    style={{
                      backgroundColor: 'var(--t-surface)',
                      borderColor: 'var(--t-line)',
                      borderRadius: radiusCard,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {line.image && (
                        <img
                          src={line.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={`h-16 w-16 shrink-0 border object-cover ${thumbRadius}`}
                          style={{ borderColor: 'var(--t-line)' }}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--t-ink)' }}>
                            {line.name}
                          </h3>
                          <span className="shrink-0 text-sm font-bold tabular-nums" style={{ color: 'var(--t-accent)' }}>
                            {line.unitPrice * line.qty} {currency}
                          </span>
                        </div>
                        {line.size && (
                          <p className="mt-1 text-xs font-semibold" style={{ color: 'var(--t-secondary)' }}>
                            {line.size.label}
                          </p>
                        )}
                        {line.addons.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {line.addons.map((a) => (
                              <span
                                key={a.id}
                                className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-medium ${
                                  isStreet ? '' : 'rounded-full'
                                }`}
                                style={{
                                  backgroundColor: 'var(--t-bg)',
                                  borderColor: 'var(--t-line)',
                                  color: 'var(--t-ink-muted)',
                                }}
                              >
                                {a.label}
                              </span>
                            ))}
                          </div>
                        )}
                        {line.note && openNoteKey !== line.key && (
                          <button
                            type="button"
                            onClick={() => setOpenNoteKey(line.key)}
                            className="mt-2 inline-flex max-w-full cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-right text-[11px] font-medium"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--t-accent) 8%, var(--t-bg))',
                              borderColor: 'color-mix(in srgb, var(--t-accent) 30%, var(--t-line))',
                              color: 'var(--t-ink)',
                              borderRadius: isStreet ? '0px' : '8px',
                            }}
                          >
                            <StickyNote className="h-3 w-3 shrink-0" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                            <span className="truncate">ملاحظة: {line.note}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div
                        className="inline-flex items-center border"
                        style={{
                          borderColor: 'var(--t-line)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.key, -1)}
                          className="flex h-11 w-11 cursor-pointer items-center justify-center"
                          style={{ color: 'var(--t-ink)' }}
                          aria-label={`تقليل ${line.name}`}
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[26px] text-center text-sm font-bold tabular-nums" style={{ color: 'var(--t-ink)' }}>
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.key, 1)}
                          className="flex h-11 w-11 cursor-pointer items-center justify-center"
                          style={{ color: 'var(--t-ink)' }}
                          aria-label={`زيادة ${line.name}`}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenNoteKey(openNoteKey === line.key ? null : line.key)
                          }
                          className="min-h-[44px] cursor-pointer text-xs font-medium underline underline-offset-4"
                          style={{ color: 'var(--t-ink-muted)' }}
                        >
                          {openNoteKey === line.key
                            ? 'إخفاء الملاحظة'
                            : line.note
                              ? 'تعديل الملاحظة'
                              : 'ملاحظة للمطبخ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveLine(line.key)}
                          className="flex h-11 w-11 cursor-pointer items-center justify-center"
                          style={{ color: 'var(--t-danger)' }}
                          aria-label={`${ui.removeItem} ${line.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {openNoteKey === line.key && (
                      <input
                        type="text"
                        value={line.note}
                        onChange={(e) => onUpdateNote(line.key, e.target.value)}
                        placeholder={ui.itemNotePlaceholder}
                        className="mt-2 min-h-[44px] w-full border px-3 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--t-bg)',
                          borderColor: 'var(--t-line)',
                          color: 'var(--t-ink)',
                          borderRadius: 'var(--t-radius-input)',
                        }}
                      />
                    )}
                  </li>
                ))}
              </ul>

              {/* Promo Code Input + 1-tap suggestion chip */}
              {activePromos.length > 0 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="promo-code-input"
                      className="block text-xs font-semibold"
                      style={{ color: 'var(--t-ink-muted)' }}
                    >
                      {ui.promoLabel}
                    </label>
                    {suggestedPromo && (
                      <button
                        type="button"
                        onClick={() => applyPromoCodeValue(suggestedPromo.code)}
                        className={`cursor-pointer border px-2.5 py-1 text-[11px] font-bold transition-opacity hover:opacity-85 ${
                          isStreet ? '' : 'rounded-full'
                        }`}
                        style={{
                          borderColor: 'color-mix(in srgb, var(--t-accent) 45%, var(--t-line))',
                          backgroundColor: 'color-mix(in srgb, var(--t-accent) 10%, var(--t-surface))',
                          color: 'var(--t-accent)',
                        }}
                      >
                        جرّب {suggestedPromo.code} — {suggestedPromo.label}
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="promo-code-input"
                      type="text"
                      dir="ltr"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (promoError) setPromoError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !appliedPromo) {
                          e.preventDefault();
                          applyPromoCodeValue(promoInput);
                        }
                      }}
                      placeholder={ui.promoPlaceholder}
                      className="min-h-[46px] min-w-0 flex-1 border px-3 text-right text-sm uppercase outline-none"
                      style={{
                        backgroundColor: 'var(--t-surface)',
                        borderColor: 'var(--t-line)',
                        color: 'var(--t-ink)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    />
                    {appliedPromo ? (
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="tactile min-h-[46px] shrink-0 cursor-pointer border px-4 text-sm font-semibold"
                        style={{
                          borderColor: 'var(--t-line)',
                          color: 'var(--t-danger)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        {ui.promoRemove}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => applyPromoCodeValue(promoInput)}
                        className="tactile min-h-[46px] shrink-0 cursor-pointer border px-4 text-sm font-semibold"
                        style={{
                          borderColor: 'var(--t-secondary)',
                          color: 'var(--t-secondary)',
                          borderRadius: 'var(--t-radius-button)',
                        }}
                      >
                        {ui.promoApply}
                      </button>
                    )}
                  </div>
                  {livePromoStatus && (
                    <p
                      role="status"
                      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium"
                      style={{
                        color:
                          livePromoStatus.tone === 'success'
                            ? 'var(--t-success)'
                            : 'var(--t-danger)',
                      }}
                    >
                      {livePromoStatus.tone === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{livePromoStatus.text}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Smart, safe Upsell Suggestions */}
              {upsellSuggestions.length > 0 && (
                <div>
                  <p className="text-xs font-bold" style={{ color: 'var(--t-ink-muted)' }}>
                    {totals.isFreeDelivery ? 'كمّل طلبك بـ' : 'ضيف صنف وقرّب للتوصيل المجاني'}
                  </p>
                  <div className="no-scrollbar mt-2 flex gap-2.5 overflow-x-auto pb-1">
                    {upsellSuggestions.map((item) => {
                      const priceMeta = getPriceMeta(item);
                      const { needsModal, isAdded } = formatSuggestionAction(item);
                      return (
                        <div
                          key={item.id}
                          className={`flex w-56 shrink-0 items-center justify-between gap-2.5 p-2 ${borderCls}`}
                          style={{
                            backgroundColor: 'var(--t-surface)',
                            borderColor: 'var(--t-line)',
                            borderRadius: radiusInput,
                          }}
                        >
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className={`h-11 w-11 shrink-0 object-cover ${thumbRadius}`}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold" style={{ color: 'var(--t-ink)' }}>
                              {item.name}
                            </p>
                            <p className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--t-secondary)' }}>
                              {priceMeta.isStartingFrom ? `يبدأ من ${priceMeta.price}` : priceMeta.price} {currency}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSuggestionAction(item)}
                            aria-label={
                              needsModal
                                ? `اختر تفاصيل ${item.name}`
                                : `${ui.addToOrder} ${item.name}`
                            }
                            className={`tactile flex h-8 shrink-0 cursor-pointer items-center justify-center border text-[11px] font-bold ${
                              needsModal || isAdded ? 'px-2.5' : 'w-8'
                            } ${isStreet ? 'layout-street-btn' : ''}`}
                            style={{
                              borderColor: isAdded
                                ? 'var(--t-success)'
                                : needsModal
                                  ? 'var(--t-accent)'
                                  : 'var(--t-line)',
                              backgroundColor: isAdded ? 'var(--t-success)' : 'var(--t-bg)',
                              color: isAdded
                                ? '#fff'
                                : needsModal
                                  ? 'var(--t-accent)'
                                  : 'var(--t-ink)',
                              borderRadius: radiusBtn,
                            }}
                          >
                            {isAdded ? (
                              <span className="inline-flex items-center gap-0.5">
                                <Check className="h-3 w-3" aria-hidden="true" />
                                اتضاف
                              </span>
                            ) : needsModal ? (
                              'اختر'
                            ) : (
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="space-y-2 border-t pt-4 text-sm tabular-nums" style={{ borderColor: 'var(--t-line)' }}>
                <div className="flex justify-between" style={{ color: 'var(--t-ink-muted)' }}>
                  <span>{ui.subtotalLabel}</span>
                  <span>{totals.subtotal} {currency}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between" style={{ color: 'var(--t-success)' }}>
                    <span>{ui.discountLabel}</span>
                    <span>-{totals.discount} {currency}</span>
                  </div>
                )}
                <div className="flex justify-between" style={{ color: 'var(--t-ink-muted)' }}>
                  <span>
                    {ui.deliveryLabel}
                    {form.mode === 'delivery' && selectedZone ? ` (${selectedZone.name})` : ''}
                  </span>
                  <span>
                    {totals.deliveryFee === 0 ? ui.freeLabel : `${totals.deliveryFee} ${currency}`}
                  </span>
                </div>
                <div
                  className="flex justify-between border-t pt-3 text-lg font-bold"
                  style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink)' }}
                >
                  <span>{ui.totalLabel}</span>
                  <span>{totals.total} {currency}</span>
                </div>
              </div>

              {!totals.meetsMinOrder && (
                <div
                  role="alert"
                  className="flex items-start gap-2 border p-3 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--t-danger)',
                    backgroundColor: 'color-mix(in srgb, var(--t-danger) 10%, var(--t-surface))',
                    color: 'var(--t-danger)',
                    borderRadius: radiusInput,
                  }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {ui.minOrderWarningPrefix} {totals.minOrder} {currency} — باقي لك{' '}
                    <span className="tabular-nums underline underline-offset-2">
                      {totals.remainingForMinOrder} {currency}
                    </span>{' '}
                    لإكمال طلب التوصيل.
                  </span>
                </div>
              )}
            </div>
          ) : step === 'details' ? (
            <div className="space-y-5">
              {hasSavedInfo && (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: 'var(--t-line)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                >
                  <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--t-success)' }}>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {ui.savedInfoNotice || 'تم ملء آخر عنوان محفوظ ليك تلقائياً'}
                  </span>
                  <button
                    type="button"
                    onClick={onClearSavedInfo}
                    className="cursor-pointer font-semibold underline underline-offset-4"
                    style={{ color: 'var(--t-ink-muted)' }}
                  >
                    {ui.clearSavedInfo || 'مسح البيانات المحفوظة'}
                  </button>
                </div>
              )}

              {/* Delivery / Pickup Toggle */}
              {delivery.pickupEnabled && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'delivery', label: config.whatsapp.labels.deliveryMode || 'توصيل', Icon: Truck },
                    { id: 'pickup', label: delivery.pickupLabel || 'استلام من الفرع', Icon: Store },
                  ].map((opt) => {
                    const active = form.mode === opt.id;
                    const OptIcon = opt.Icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onUpdateForm({ mode: opt.id as 'delivery' | 'pickup' });
                          setErrors({});
                        }}
                        aria-pressed={active}
                        className={`tactile flex min-h-[50px] cursor-pointer items-center justify-center gap-2 px-4 text-sm font-bold transition-colors ${borderCls} ${
                          isStreet && active ? 'layout-street-btn' : ''
                        }`}
                        style={{
                          borderColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                          backgroundColor: active
                            ? 'color-mix(in srgb, var(--t-accent) 12%, var(--t-surface))'
                            : 'var(--t-surface)',
                          color: active ? 'var(--t-accent)' : 'var(--t-ink)',
                          borderRadius: radiusBtn,
                        }}
                      >
                        <OptIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div>
                <label htmlFor="cust-name" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.nameLabel}
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    onUpdateForm({ name: e.target.value });
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder={ui.namePlaceholder}
                  className="mt-1.5 min-h-[48px] w-full border px-4 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: errors.name ? 'var(--t-danger)' : 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.phoneLabel}
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => {
                    onUpdateForm({ phone: e.target.value });
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder={ui.phonePlaceholder}
                  className="mt-1.5 min-h-[48px] w-full border px-4 text-right text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: errors.phone ? 'var(--t-danger)' : 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                    {errors.phone}
                  </p>
                )}
              </div>

              {form.mode === 'delivery' ? (
                <>
                  <div>
                    <label htmlFor="cust-zone" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                      {ui.areaLabel}
                    </label>
                    <select
                      id="cust-zone"
                      value={form.zoneId}
                      onChange={(e) => {
                        onUpdateForm({ zoneId: e.target.value });
                        setErrors((prev) => ({ ...prev, zoneId: '' }));
                      }}
                      className="mt-1.5 min-h-[48px] w-full border px-4 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--t-surface)',
                        borderColor: errors.zoneId ? 'var(--t-danger)' : 'var(--t-line)',
                        color: 'var(--t-ink)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    >
                      <option value="">{ui.areaPlaceholder}</option>
                      {activeZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} ({z.fee} {currency} — {z.eta})
                        </option>
                      ))}
                    </select>
                    {errors.zoneId && (
                      <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                        {errors.zoneId}
                      </p>
                    )}

                    {/* Live ETA & Fee Reassurance Card */}
                    {selectedZone && (
                      <div
                        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border px-3.5 py-2.5 text-xs"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--t-accent) 8%, var(--t-surface))',
                          borderColor: 'color-mix(in srgb, var(--t-accent) 30%, var(--t-line))',
                          borderRadius: radiusInput,
                        }}
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--t-ink)' }}>
                          <Clock className="h-3.5 w-3.5" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                          الوصول المتوقع: {selectedZone.eta}
                        </span>
                        <span
                          className="font-bold tabular-nums"
                          style={{ color: totals.isFreeDelivery ? 'var(--t-success)' : 'var(--t-accent)' }}
                        >
                          {totals.isFreeDelivery
                            ? 'توصيل مجاني ✓'
                            : `رسوم التوصيل: ${totals.deliveryFee} ${currency}`}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cust-address" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                      {ui.addressLabel}
                    </label>
                    <textarea
                      id="cust-address"
                      rows={2}
                      value={form.address}
                      onChange={(e) => {
                        onUpdateForm({ address: e.target.value });
                        setErrors((prev) => ({ ...prev, address: '' }));
                      }}
                      placeholder={ui.addressPlaceholder}
                      className="mt-1.5 w-full border p-3.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--t-surface)',
                        borderColor: errors.address ? 'var(--t-danger)' : 'var(--t-line)',
                        color: 'var(--t-ink)',
                        borderRadius: 'var(--t-radius-input)',
                      }}
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                        {errors.address}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div
                  className="border p-4 text-sm"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: 'var(--t-line)',
                    borderRadius: 'var(--t-radius-card)',
                  }}
                >
                  <p className="font-bold" style={{ color: 'var(--t-ink)' }}>
                    {business.branchAddress}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
                    {delivery.pickupNote}
                  </p>
                </div>
              )}

              {/* Payment methods */}
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.paymentLabel}
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(delivery.paymentMethods || []).map((pm) => {
                    const active = form.payment === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => onUpdateForm({ payment: pm.id })}
                        aria-pressed={active}
                        className={`tactile flex min-h-[60px] cursor-pointer flex-col items-start justify-center p-3 text-right transition-colors ${borderCls}`}
                        style={{
                          borderColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                          backgroundColor: active
                            ? 'color-mix(in srgb, var(--t-accent) 12%, var(--t-surface))'
                            : 'var(--t-surface)',
                          color: 'var(--t-ink)',
                          borderRadius: radiusInput,
                        }}
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                          <span style={{ color: active ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}>
                            {paymentIcon(pm.label)}
                          </span>
                          {pm.label}
                        </span>
                        <span className="mt-0.5 text-[11px]" style={{ color: 'var(--t-ink-muted)' }}>
                          {pm.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {isInstaPaySelected && (
                  <div
                    data-testid="cart-instapay-reassurance"
                    className="mt-2.5 flex items-start gap-2 border px-3 py-2 text-[11.5px] leading-relaxed"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--t-success) 40%, var(--t-line))',
                      backgroundColor: 'color-mix(in srgb, var(--t-success) 9%, var(--t-surface))',
                      color: 'var(--t-ink)',
                      borderRadius: radiusInput,
                    }}
                  >
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--t-success)' }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong>اختياري تماماً:</strong> مفيش أي تحويل أو دفع جوه الصفحة. الكاش عند الاستلام هو الأساسي، ولو اخترت إنستاباي بيتم فقط بعد تأكيد المطعم معاك على واتساب.
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="order-note" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.orderNoteLabel}
                </label>
                <input
                  id="order-note"
                  type="text"
                  value={form.note}
                  onChange={(e) => onUpdateForm({ note: e.target.value })}
                  placeholder={ui.orderNotePlaceholder}
                  className="mt-1.5 min-h-[48px] w-full border px-4 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
              </div>

              {/* Zero-risk reassurance line */}
              <div
                className="flex items-center gap-2 border px-3.5 py-2.5 text-xs"
                style={{
                  borderColor: 'var(--t-line)',
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-ink-muted)',
                  borderRadius: radiusInput,
                }}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--t-success)' }} aria-hidden="true" />
                <span>لن يُخصم منك أي مبلغ الآن — الخطوة القادمة هي مراجعة الرسالة قبل الإرسال.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Executive Order Summary Card */}
              <div
                className={`${borderCls} p-3.5`}
                style={{
                  backgroundColor: 'var(--t-surface)',
                  borderColor: 'var(--t-line)',
                  borderRadius: radiusCard,
                }}
              >
                <div className="flex items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: 'var(--t-line)' }}>
                  <div>
                    <p className="text-[11px] font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                      ملخص الطلب قبل الإرسال
                    </p>
                    <p className="mt-0.5 text-sm font-bold" style={{ color: 'var(--t-ink)' }}>
                      {isDraftPreview
                        ? `${previewForm.name} · معاينة بدون بيانات`
                        : (
                          <>
                            {form.name} ·{' '}
                            <span dir="ltr" className="tabular-nums">
                              {form.phone}
                            </span>
                          </>
                        )}
                    </p>
                  </div>
                  <span
                    className="text-lg font-extrabold tabular-nums"
                    style={{ color: 'var(--t-accent)' }}
                  >
                    {totals.total} {currency}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--t-ink-muted)' }}>
                    {form.mode === 'delivery' ? (
                      <Truck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                    ) : (
                      <Store className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                    )}
                    <span className="truncate font-medium" style={{ color: 'var(--t-ink)' }}>
                      {form.mode === 'delivery'
                        ? selectedZone
                          ? `${selectedZone.name} · ${selectedZone.eta}`
                          : 'توصيل'
                        : delivery.pickupLabel || 'استلام من الفرع'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--t-ink-muted)' }}>
                    <Banknote className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--t-accent)' }} aria-hidden="true" />
                    <span className="truncate font-medium" style={{ color: 'var(--t-ink)' }}>
                      {selectedPayment?.label || 'الدفع عند الاستلام'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Honest Preview-Mode Notice (always visible above the fold) */}
              <div
                data-testid="cart-review-notice"
                className="flex items-start gap-2 border px-3 py-2 text-[11px] leading-relaxed"
                style={{
                  borderColor: isDraftPreview
                    ? 'color-mix(in srgb, var(--t-accent) 45%, var(--t-line))'
                    : 'var(--t-line)',
                  backgroundColor: isDraftPreview
                    ? 'color-mix(in srgb, var(--t-accent) 10%, var(--t-surface))'
                    : 'var(--t-surface)',
                  color: isDraftPreview ? 'var(--t-ink)' : 'var(--t-ink-muted)',
                  borderRadius: radiusInput,
                }}
              >
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: isDraftPreview ? 'var(--t-accent)' : 'var(--t-secondary)' }} aria-hidden="true" />
                <span>
                  {isDraftPreview
                    ? 'مسودة تجريبية سريعة (بدون ملء البيانات) — ده شكل الرسالة اللي بتوصل على واتساب مطعمك. للإرسال الفعلي اضغط «إكمال البيانات».'
                    : `${business.badgeNote || 'وضع معاينة تجريبي'} — رقم الواتساب للعرض فقط؛ عند الإطلاق الفعلي تفتح الرسالة مباشرة على رقم مطعمك لتأكيد الطلب.`}
                </span>
              </div>

              {/* Styled WhatsApp Chat Bubble Preview */}
              <div
                className="overflow-hidden border"
                style={{
                  borderColor: 'color-mix(in srgb, var(--t-whatsapp) 35%, var(--t-line))',
                  backgroundColor: '#0E1915',
                  borderRadius: radiusCard,
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b px-3.5 py-2"
                  style={{
                    backgroundColor: '#15251F',
                    borderColor: 'rgba(255,255,255,0.08)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--t-whatsapp)', color: 'var(--t-whatsapp-ink)' }}
                      aria-hidden="true"
                    >
                      <MessageCircle className="h-3 w-3" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#F1F5F2]">{business.name}</p>
                      <p className="text-[10px] text-[#9BB0A5]">معاينة نص الرسالة كما سيصل على واتساب</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-[#9BB0A5]">مسودة جاهزة</span>
                </div>

                <div className="p-3">
                  <div
                    className="mr-auto max-w-[96%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-right shadow-sm"
                    style={{ backgroundColor: '#1E4635' }}
                  >
                    <p className="whitespace-pre-wrap break-words font-sans text-[12.5px] leading-[1.65] text-[#EEF7F2]">
                      {waMessage}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#A8C9B8]">
                      <span>{previewTimeLabel}</span>
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-6 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="min-h-[44px] cursor-pointer underline underline-offset-4"
                  style={{ color: 'var(--t-ink-muted)' }}
                >
                  {ui.editCart}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="min-h-[44px] cursor-pointer underline underline-offset-4"
                  style={{ color: 'var(--t-ink-muted)' }}
                >
                  {ui.editDetails}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Drawer Action Footer */}
        {lines.length > 0 && (
          <div
            className="border-t p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--t-surface)',
              borderColor: 'var(--t-line)',
              paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
            }}
          >
            {step === 'cart' && (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={!totals.meetsMinOrder}
                  onClick={handleGoToDetails}
                  className="flex min-h-[52px] w-full cursor-pointer items-center justify-between px-5 text-base font-bold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                  style={{
                    backgroundColor: 'var(--t-accent)',
                    color: 'var(--t-accent-ink)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  <span>{ui.continueToDetails}</span>
                  <span className="tabular-nums">
                    {totals.total} {currency}
                  </span>
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--t-ink-muted)' }}>
                  <span>تأكيد عبر واتساب · لا يوجد دفع داخل الصفحة</span>
                  <button
                    type="button"
                    onClick={handleSkipToPreview}
                    data-testid="cart-skip-to-wa-preview-btn"
                    className="cursor-pointer font-bold underline underline-offset-4 transition-opacity hover:opacity-80"
                    style={{ color: 'var(--t-accent)' }}
                  >
                    عاين رسالة واتساب فوراً ←
                  </button>
                </div>
              </div>
            )}

            {step === 'details' && (
              <div className="space-y-2">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="min-h-[50px] cursor-pointer border px-4 text-sm font-semibold"
                    style={{
                      borderColor: 'var(--t-line)',
                      color: 'var(--t-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    {ui.editCart}
                  </button>
                  <button
                    type="button"
                    onClick={handleReviewOrder}
                    className="flex min-h-[50px] flex-1 cursor-pointer items-center justify-between px-5 text-base font-bold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--t-accent)',
                      color: 'var(--t-accent-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    <span>{ui.reviewOrder}</span>
                    <span className="tabular-nums">
                      {totals.total} {currency}
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSkipToPreview}
                  data-testid="details-skip-to-wa-preview-btn"
                  className="flex min-h-[34px] w-full cursor-pointer items-center justify-center text-xs font-bold underline underline-offset-4 transition-opacity hover:opacity-80"
                  style={{ color: 'var(--t-ink-muted)' }}
                >
                  تخطّي البيانات ومعاينة مسودة رسالة واتساب ←
                </button>
              </div>
            )}

            {step === 'review' && (
              <div className="flex flex-col gap-2.5 sm:flex-row">
                {isDraftPreview ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsDraftPreview(false);
                      setStep('details');
                    }}
                    className="flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 px-5 text-sm font-bold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--t-accent)',
                      color: 'var(--t-accent-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>إكمال البيانات لإرسال فعلي</span>
                  </button>
                ) : (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleWhatsAppSend}
                    className="flex min-h-[52px] flex-1 items-center justify-center gap-2 px-5 text-base font-bold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--t-whatsapp)',
                      color: 'var(--t-whatsapp-ink)',
                      borderRadius: 'var(--t-radius-button)',
                    }}
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <span>{ui.sendWhatsApp}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 border px-4 text-sm font-semibold transition-colors"
                  style={{
                    borderColor: copiedOrder ? 'var(--t-success)' : 'var(--t-line)',
                    color: copiedOrder ? 'var(--t-success)' : 'var(--t-ink)',
                    backgroundColor: 'var(--t-bg)',
                    borderRadius: 'var(--t-radius-button)',
                  }}
                >
                  {copiedOrder ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{ui.copiedOrder || 'تم نسخ الطلب'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{ui.copyOrder || 'نسخ الطلب'}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
