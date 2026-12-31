import { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  Flame,
  HelpCircle,
  MapPin,
  Menu,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { AppConfig, TemplateLayout } from '../types';
import { buildWhatsAppUrl } from '../../js/whatsapp.js';
import { LiveBeacon, ScrollProgressBar } from './LuxuryMotion';
import { scrollToTarget } from '../utils/navigation';
import { BrandLogoMark } from './BrandLogoMark';

interface HeaderProps {
  config: AppConfig;
  layout?: TemplateLayout;
  backdropMode?: 'dark' | 'light';
  itemCount: number;
  isOpen: boolean;
  activeSection: string;
  scrolled: boolean;
  availableSections: Set<string>;
  onNavigate?: (id: string) => void;
  onOpenCart: () => void;
}

export function Header({
  config,
  layout = 'editorial',
  backdropMode = 'dark',
  itemCount,
  isOpen,
  activeSection,
  scrolled,
  availableSections,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const { business, ui, seo } = config;
  const isBooking = business.mode === 'booking';
  const isStreet = layout === 'street-bold';
  const isFood = Boolean(seo?.servesCuisine);
  const [bump, setBump] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNav = [
    { id: 'featured', label: ui.featuredTitle || 'الأكثر طلباً', Icon: Flame },
    { id: 'offers', label: ui.navOffers, Icon: Sparkles },
    { id: 'menu', label: ui.navMenu, Icon: isFood ? UtensilsCrossed : ShoppingBag },
    { id: 'reviews', label: ui.navReviews, Icon: Star },
    { id: 'delivery', label: ui.navDelivery, Icon: MapPin },
  ].filter((item) => item.label && availableSections.has(item.id));

  const mobileOnlyNav = [
    { id: 'faq', label: 'الأسئلة الشائعة', Icon: HelpCircle },
  ].filter((item) => availableSections.has(item.id));

  const allMobileNav = [...primaryNav, ...mobileOnlyNav];

  useEffect(() => {
    if (itemCount === 0) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 380);
    return () => clearTimeout(t);
  }, [itemCount]);

  // Close mobile menu when resizing to desktop or pressing Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  // Close drawer whenever switching brands
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [business.name]);

  const handleJump = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate?.(id);
    scrollToTarget(id === 'top' ? '#top' : `#${id}`);
  };

  const quickWaUrl = buildWhatsAppUrl(
    business.whatsapp,
    `أهلاً ${business.name}، عايز أستفسر عن ${isBooking ? 'الحجز والمواعيد' : 'المنيو والطلب'}`
  );

  return (
    <header
      data-scrolled={scrolled ? 'true' : 'false'}
      className={`header-shell glass-surface sticky top-0 z-30 w-full ${
        isStreet ? 'border-b-2' : 'border-b'
      }`}
      style={{
        height: scrolled ? '3.5rem' : '3.85rem',
        backgroundColor: scrolled
          ? 'color-mix(in srgb, var(--t-bg) 94%, transparent)'
          : 'color-mix(in srgb, var(--t-bg) 86%, transparent)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Mobile Menu Toggle + Brand Wordmark + Live Dot */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-header-menu"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className={`tactile inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center md:hidden ${
              isStreet ? 'border-2' : 'border'
            }`}
            style={{
              backgroundColor: mobileMenuOpen ? 'var(--t-surface-elevated)' : 'var(--t-surface)',
              borderColor: 'var(--t-line)',
              color: 'var(--t-ink)',
              borderRadius: isStreet ? '0px' : 'var(--t-radius-button)',
            }}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleJump('top');
            }}
            aria-label={business.name}
            title={business.name}
            className="tactile inline-flex min-w-0 items-center gap-2 sm:gap-2.5 whitespace-nowrap hover:opacity-90"
            style={{ color: 'var(--t-ink)' }}
          >
            {business.logo ? (
              <span className="inline-flex min-w-0 items-center gap-2 sm:gap-2.5">
                <BrandLogoMark
                  src={business.logo}
                  alt={business.name}
                  surface={business.logoSurface}
                  backdropMode={backdropMode}
                  size="header"
                  variant={isStreet ? 'street' : 'default'}
                  dataTestId="preview-header-logo"
                />
                <span
                  data-testid="preview-header-brand-name"
                  className="font-display max-w-[104px] truncate text-sm font-bold leading-tight sm:max-w-[164px] sm:text-lg"
                >
                  {business.name}
                </span>
              </span>
            ) : (
              <span
                data-testid="preview-header-brand-name"
                className="font-display max-w-[180px] truncate text-lg font-bold tracking-normal sm:max-w-none sm:text-2xl"
              >
                {business.name}
              </span>
            )}
            <span className="hidden shrink-0 sm:inline-flex" title={isOpen ? ui.openNow : ui.closedNow}>
              <LiveBeacon isOpen={isOpen} />
            </span>
          </a>
        </div>

        {/* Zone 2: Live ScrollSpy Desktop Navigation */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-6 text-sm font-medium md:flex lg:gap-7"
          style={{ color: 'var(--t-ink-muted)' }}
        >
          {primaryNav.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleJump(item.id);
                }}
                className="nav-link-item shrink-0 whitespace-nowrap py-1"
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action CTA with lively bounce badge */}
        <button
          type="button"
          onClick={onOpenCart}
          className={`tactile btn-sheen inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3.5 text-sm font-bold sm:px-4 ${
            bump ? 'anim-pop-bump' : ''
          } ${isStreet ? 'layout-street-btn' : ''}`}
          style={{
            backgroundColor: 'var(--t-accent)',
            color: 'var(--t-accent-ink)',
            borderRadius: isStreet ? '0px' : 'var(--t-radius-button)',
          }}
          aria-label={isBooking ? ui.bookNow || 'احجز الآن' : `${ui.cartLabel} (${itemCount})`}
        >
          {isBooking ? (
            <>
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{ui.bookNow || 'احجز الآن'}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{ui.cartLabel}</span>
              {itemCount > 0 && (
                <span
                  className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-black tabular-nums"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    color: 'var(--t-ink)',
                  }}
                >
                  {itemCount}
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {/* Responsive Slide-down Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 top-full h-[100vh] bg-black/45 backdrop-blur-[2px] md:hidden"
          />
          <div
            id="mobile-header-menu"
            role="navigation"
            aria-label="قائمة الموبايل"
            className={`anim-mobile-menu absolute inset-x-0 top-full z-40 shadow-2xl md:hidden ${
              isStreet ? 'border-b-2' : 'border-b'
            }`}
            style={{
              backgroundColor: 'var(--t-bg)',
              borderColor: 'var(--t-line)',
            }}
          >
            <div className="mx-auto max-w-6xl space-y-2 px-4 py-4">
              {/* Live open/closed status ribbon */}
              <div
                className={`mb-3 flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold ${
                  isStreet ? 'border-2' : 'border'
                }`}
                style={{
                  backgroundColor: 'var(--t-surface)',
                  borderColor: 'var(--t-line)',
                  borderRadius: isStreet ? '0px' : 'var(--t-radius-input)',
                }}
              >
                <span className="inline-flex items-center gap-2" style={{ color: 'var(--t-ink)' }}>
                  <LiveBeacon isOpen={isOpen} />
                  <span>{isOpen ? ui.openNow : ui.closedNow}</span>
                </span>
                <span className="truncate" style={{ color: 'var(--t-ink-muted)' }}>
                  {business.workingHours.display}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-1">
                {allMobileNav.map((item) => {
                  const Icon = item.Icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.id)}
                      className={`tactile flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 px-3.5 text-right text-sm font-semibold ${
                        isStreet && isActive ? 'border-2' : ''
                      }`}
                      style={{
                        backgroundColor: isActive
                          ? 'color-mix(in srgb, var(--t-accent) 12%, var(--t-surface))'
                          : 'transparent',
                        color: isActive ? 'var(--t-accent)' : 'var(--t-ink)',
                        borderColor: isActive ? 'var(--t-accent)' : 'transparent',
                        borderRadius: isStreet ? '0px' : 'var(--t-radius-input)',
                      }}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <ChevronLeft className="h-4 w-4 opacity-50" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 border-t pt-3" style={{ borderColor: 'var(--t-line)' }}>
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`tactile flex min-h-[46px] w-full items-center justify-center gap-2 text-sm font-bold ${
                    isStreet ? 'layout-street-btn' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--t-whatsapp)',
                    color: 'var(--t-whatsapp-ink)',
                    borderRadius: isStreet ? '0px' : 'var(--t-radius-button)',
                  }}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{ui.floatingWhatsappLabel || 'تواصل عبر واتساب'}</span>
                </a>
              </div>
            </div>
          </div>
        </>
      )}

      <ScrollProgressBar />
    </header>
  );
}
