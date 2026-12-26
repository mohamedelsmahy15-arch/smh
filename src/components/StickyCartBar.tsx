import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ShoppingBag } from 'lucide-react';
import type { AppConfig } from '../types';

interface StickyCartBarProps {
  config: AppConfig;
  itemCount: number;
  subtotal: number;
  freeOver: number;
  freeDeliveryProgress?: number;
  isFreeDelivery: boolean;
  remainingForFreeDelivery: number;
  cartAddCount?: number;
  onOpenCart: () => void;
}

export function StickyCartBar({
  config,
  itemCount,
  subtotal,
  freeOver,
  freeDeliveryProgress,
  isFreeDelivery,
  remainingForFreeDelivery,
  cartAddCount = 0,
  onOpenCart,
}: StickyCartBarProps) {
  const [bounceTick, setBounceTick] = useState(0);
  const [isFirstReveal, setIsFirstReveal] = useState(false);
  const prevAddCountRef = useRef(cartAddCount);
  const wasEmptyRef = useRef(itemCount === 0);

  useEffect(() => {
    if (cartAddCount > prevAddCountRef.current) {
      setIsFirstReveal(wasEmptyRef.current);
      setBounceTick((n) => n + 1);
    }
    prevAddCountRef.current = cartAddCount;
    wasEmptyRef.current = itemCount === 0;
  }, [cartAddCount, itemCount]);

  if (itemCount === 0) return null;
  const { ui, business } = config;
  const currency = business.currencyLabel;
  const progress =
    typeof freeDeliveryProgress === 'number'
      ? Math.max(0, Math.min(100, freeDeliveryProgress))
      : freeOver > 0
        ? Math.min(100, Math.round((subtotal / freeOver) * 100))
        : 100;

  const barBounceClass =
    bounceTick === 0
      ? ''
      : bounceTick % 2 === 1
        ? 'anim-cart-bar-bounce-a'
        : 'anim-cart-bar-bounce-b';

  const ctaBounceClass =
    bounceTick === 0
      ? ''
      : bounceTick % 2 === 1
        ? 'anim-cart-cta-bounce-a'
        : 'anim-cart-cta-bounce-b';

  // Delay slightly when sliding in from hidden so the bounce lands right as the bar settles
  const bounceDelay = isFirstReveal ? '120ms' : '0ms';

  return (
    <div
      data-bounce-tick={bounceTick}
      className="anim-sheet-up glass-surface fixed inset-x-0 bottom-0 z-30 border-t px-4 py-2"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--t-surface) 93%, transparent)',
        borderColor: 'var(--t-line)',
        paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {/* Razor-thin live free-delivery progress indicator */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-transparent">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            backgroundColor: isFreeDelivery ? 'var(--t-success)' : 'var(--t-accent)',
            transitionTimingFunction: 'var(--ease-spring)',
          }}
        />
      </div>

      <div
        className={`mx-auto flex h-11 max-w-4xl items-center justify-between gap-3 ${barBounceClass}`}
        style={bounceTick > 0 ? { animationDelay: bounceDelay } : undefined}
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tabular-nums" style={{ color: 'var(--t-ink)' }}>
            {itemCount} صنف · {subtotal} {currency}
          </p>
          <p
            className="truncate text-[11px] font-medium tabular-nums"
            style={{ color: isFreeDelivery ? 'var(--t-success)' : 'var(--t-secondary)' }}
          >
            {isFreeDelivery
              ? ui.freeDeliveryUnlocked
              : `${ui.freeDeliveryRemainingPrefix} ${remainingForFreeDelivery} ${currency} ${ui.freeDeliveryRemainingSuffix}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className={`tactile inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 text-sm font-bold shadow-sm ${ctaBounceClass}`}
          style={{
            backgroundColor: 'var(--t-accent)',
            color: 'var(--t-accent-ink)',
            borderRadius: 'var(--t-radius-button)',
            ...(bounceTick > 0 ? { animationDelay: bounceDelay } : {}),
          }}
        >
          <ShoppingBag
            key={bounceTick}
            className={`h-4 w-4 ${bounceTick > 0 ? 'anim-pop-bump' : ''}`}
            style={bounceTick > 0 ? { animationDelay: bounceDelay } : undefined}
            aria-hidden="true"
          />
          <span>{ui.orderNow}</span>
          <ChevronLeft className="anim-chevron-2 h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
