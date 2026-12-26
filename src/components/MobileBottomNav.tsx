import { useEffect, useState } from 'react';
import { Grid2x2, Home, MapPin, ShoppingBag, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { AppConfig } from '../types';
import { scrollToTarget } from '../utils/navigation';

interface MobileBottomNavProps {
  config: AppConfig;
  itemCount: number;
  hasCartBar: boolean;
  activeSection?: string;
  availableSections: Set<string>;
  onOpenCart: () => void;
}

export function MobileBottomNav({
  config,
  itemCount,
  hasCartBar,
  activeSection = 'top',
  availableSections,
  onOpenCart,
}: MobileBottomNavProps) {
  const { ui, business, seo } = config;
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (itemCount === 0) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 380);
    return () => clearTimeout(t);
  }, [itemCount]);

  // Hide when StickyCartBar takes over bottom slot so mobile sticky chrome stays compact
  if (hasCartBar || business.mode === 'booking') return null;

  const isFood = Boolean(seo?.servesCuisine);
  const MenuIcon = isFood ? UtensilsCrossed : Grid2x2;
  const hasOffers = availableSections.has('offers');
  const thirdId: 'offers' | 'delivery' = hasOffers ? 'offers' : 'delivery';
  const thirdLabel = hasOffers ? ui.navOffers : ui.navDelivery;
  const ThirdIcon = hasOffers ? Sparkles : MapPin;

  const active =
    activeSection === 'menu' || activeSection === thirdId ? activeSection : 'top';

  const jumpTo = (id: 'top' | 'menu' | 'offers' | 'delivery') => {
    scrollToTarget(`#${id}`);
  };

  return (
    <nav
      aria-label="تنقل الموبايل السريع"
      className="glass-surface fixed inset-x-0 bottom-0 z-30 border-t md:hidden"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--t-surface) 92%, transparent)',
        borderColor: 'var(--t-line)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="mx-auto grid h-14 max-w-md grid-cols-4">
        <button
          type="button"
          onClick={() => jumpTo('top')}
          className="tactile flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
          style={{ color: active === 'top' ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}
        >
          <Home className="h-4.5 w-4.5" aria-hidden="true" />
          <span>الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => jumpTo('menu')}
          className="tactile flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
          style={{ color: active === 'menu' ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}
        >
          <MenuIcon className="h-4.5 w-4.5" aria-hidden="true" />
          <span>{ui.navMenu}</span>
        </button>

        <button
          type="button"
          onClick={() => jumpTo(thirdId)}
          className="tactile flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
          style={{ color: active === thirdId ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}
        >
          <ThirdIcon className="h-4.5 w-4.5" aria-hidden="true" />
          <span>{thirdLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="tactile relative flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
          style={{ color: itemCount > 0 ? 'var(--t-accent)' : 'var(--t-ink-muted)' }}
        >
          <span className={`relative inline-flex ${bump ? 'anim-pop-bump' : ''}`}>
            <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
            {itemCount > 0 && (
              <span
                className="absolute -top-1.5 -left-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--t-accent)',
                  color: 'var(--t-accent-ink)',
                }}
              >
                {itemCount}
              </span>
            )}
          </span>
          <span>{ui.cartLabel}</span>
        </button>
      </div>
    </nav>
  );
}
