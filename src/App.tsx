import { useEffect, useMemo, useState } from 'react';
import defaultConfigData from '../config.json';
import type {
  AppConfig,
  CartLine,
  CheckoutForm,
  MenuAddon,
  MenuItem,
  MenuSize,
  OfferCombo,
  TemplateLayout,
} from './types';
import { LayoutGrid, Sparkles, Trophy } from 'lucide-react';
import {
  CART_STORAGE_KEY,
  CUSTOMER_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  addToCart,
  calculateCartTotals,
  clearCustomerStorage,
  getTenantStorageKey,
  loadCartFromStorage,
  loadCustomerFromStorage,
  loadFavoritesFromStorage,
  removeLine,
  saveCartToStorage,
  saveCustomerToStorage,
  saveFavoritesToStorage,
  toggleFavoriteId,
  updateLineNote,
  updateLineQty,
} from '../js/cart.js';
import { canAddItem, itemNeedsModal } from '../js/menu.js';
import { captureAndGetUtm } from '../js/whatsapp.js';
import { getOpenStatus } from '../js/hours.js';
import { applySeoAndThemeMeta } from '../js/seo.js';
import { initTracking, trackEvent } from '../js/tracking.js';
import { getAvailableSections } from './utils/navigation';
import { useActiveSection } from './hooks/useActiveSection';
import {
  applyMerchantBusinessPatch,
  applyMerchantItemPatch,
  clearMerchantOverride,
  loadMerchantOverride,
  saveMerchantOverride,
  serializeConfigForDownload,
} from '../js/merchant.js';
import {
  computeChallengeSummary,
  createInitialChallengeState,
  getChallengeLauncherLabel,
  getChallengeVocabulary,
  recordMenuSaved,
  recordOrderTest,
  recordQrAction,
  recordStyleSwitch,
  setChallengeBrandName,
  type ChallengeProgress,
  type ChallengeStageId,
} from '../js/challenge.js';
import {
  SMH_SAMPLE_URLS,
  getSmhProduct,
  isValidSampleKey,
  type SampleKey,
} from './config/smhCatalog';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SmartBasketCard } from './components/SmartBasketCard';
import { TrustBar } from './components/TrustBar';
import { FeaturedSection } from './components/FeaturedSection';
import { MenuSection } from './components/MenuSection';
import { OffersSection } from './components/OffersSection';
import { StorySection } from './components/StorySection';
import { ReviewsSection } from './components/ReviewsSection';
import { DeliverySection } from './components/DeliverySection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { ItemOptionsModal } from './components/ItemOptionsModal';
import { BookingModal } from './components/BookingModal';
import { CartDrawer } from './components/CartDrawer';
import { StickyCartBar } from './components/StickyCartBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { OfflineIndicator } from './components/PwaHelpers';
import { SmhControlHub, type SmhHubRole, type SmhHubTab } from './components/SmhControlHub';
import { OwnerChallengeGuide, type ChallengeLogoPayload } from './components/OwnerChallengeGuide';
import { PreviewTierBanner } from './components/smh/PreviewTierBanner';
import type { SmhPackageId } from './utils/smhSite';
import { DEMO_CATEGORIES, type HeroDemoCategoryKey, type VenueMode } from './data/smhDemoMenuData';
import {
  composeSpecialtyAppConfig,
  loadPreviewLogoData,
  parseSpecialtyList,
  parseVenueMode,
  savePreviewLogoData,
} from './utils/smhComboBuilder';
import {
  BRAND_AUTO_PRESET_KEY,
  buildLogoThemePreset,
  loadPreviewLogoPalette,
  savePreviewLogoPalette,
  type LogoPalette,
} from './utils/smhLogoTheme';
import { sanitizeConfigForCustomBrand } from './utils/smhBrandSanitizer';

interface AppProps {
  tierContext?: SmhPackageId | null;
  showSmhReturnBanner?: boolean;
  onBackToSite?: () => void;
  onSwitchToCampaign?: () => void;
}

const defaultConfig = defaultConfigData as AppConfig;

const DEFAULT_SECTIONS = [
  'hero',
  'trust',
  'featured',
  'offers',
  'menu',
  'reviews',
  'story',
  'delivery',
  'faq',
];

function getInitialUrlState(): {
  sample: SampleKey;
  specialties: HeroDemoCategoryKey[];
  venue: VenueMode;
  theme: string | null;
  openHub: boolean;
  hubRole: SmhHubRole;
  hubTab: SmhHubTab;
  startChallenge: boolean;
  brand: string | null;
} {
  if (typeof window === 'undefined') {
    return {
      sample: 'seafood',
      specialties: [],
      venue: 'restaurant',
      theme: null,
      openHub: false,
      hubRole: 'agency',
      hubTab: 'showcase',
      startChallenge: false,
      brand: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const demoParam = params.get('demo');
  const specialties = parseSpecialtyList(params.get('specialties'));
  const venue = parseVenueMode(params.get('venue'));
  const themeParam = params.get('theme');
  const hubParam = params.get('hub');
  const rawBrand = (params.get('brand') || '').trim().slice(0, 48);
  const brand = rawBrand.length > 0 ? rawBrand : null;
  const startChallenge = params.get('challenge') === '1';
  const isMerchantHub = hubParam === 'merchant';
  const isAgencyHub = hubParam === 'smh' || window.location.hash === '#smh';
  return {
    sample: isValidSampleKey(demoParam) ? demoParam : 'seafood',
    specialties,
    venue,
    theme: themeParam && themeParam.trim() ? themeParam.trim() : null,
    openHub: !startChallenge && (isMerchantHub || isAgencyHub),
    hubRole: isMerchantHub ? 'merchant' : 'agency',
    hubTab: isMerchantHub ? 'overview' : 'showcase',
    startChallenge,
    brand,
  };
}

function syncBrowserUrl(sample: SampleKey, theme?: string | null) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (sample && sample !== 'seafood') {
      url.searchParams.set('demo', sample);
    } else {
      url.searchParams.delete('demo');
    }
    if (theme) {
      url.searchParams.set('theme', theme);
    } else {
      url.searchParams.delete('theme');
    }
    url.searchParams.delete('hub');
    url.searchParams.delete('challenge');
    if (url.hash === '#smh') url.hash = '';
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API restrictions in embedded frames
  }
}

function applyThemeCssVariables(presetKey: string, config: AppConfig) {
  const preset =
    config.theme.presets[presetKey] ||
    config.theme.presets[config.theme.preset] ||
    Object.values(config.theme.presets)[0];
  if (!preset || typeof document === 'undefined') return preset;

  const layout: TemplateLayout = preset.layout || 'editorial';
  const root = document.documentElement;
  root.setAttribute('data-theme', presetKey);
  root.setAttribute('data-mode', preset.mode || 'dark');
  root.setAttribute('data-layout', layout);

  const c = preset.colors;
  root.style.setProperty('--t-bg', c.bg);
  root.style.setProperty('--t-surface', c.surface);
  root.style.setProperty('--t-surface-elevated', c.surfaceElevated);
  root.style.setProperty('--t-line', c.line);
  root.style.setProperty('--t-ink', c.ink);
  root.style.setProperty('--t-ink-muted', c.inkMuted);
  root.style.setProperty('--t-accent', c.accent);
  root.style.setProperty('--t-accent-hover', c.accentHover);
  root.style.setProperty('--t-accent-ink', c.accentInk);
  root.style.setProperty('--t-secondary', c.secondary);
  root.style.setProperty('--t-danger', c.danger);
  root.style.setProperty('--t-success', c.success);
  root.style.setProperty('--t-whatsapp', c.whatsapp);
  root.style.setProperty('--t-whatsapp-ink', c.whatsappInk);
  root.style.setProperty('--t-hero-veil', c.heroVeil);
  root.style.setProperty('--t-font-display', preset.fonts.display);
  root.style.setProperty('--t-font-body', preset.fonts.body);
  root.style.setProperty('--t-radius-card', preset.radius.card);
  root.style.setProperty('--t-radius-button', preset.radius.button);
  root.style.setProperty('--t-radius-input', preset.radius.input);
  root.style.setProperty('--t-radius-tab', preset.radius.tab);
  return preset;
}

export default function App({
  tierContext = null,
  showSmhReturnBanner = false,
  onBackToSite,
  onSwitchToCampaign,
}: AppProps = {}) {
  const initialUrl = useMemo(() => getInitialUrlState(), []);

  const hasDynamicSpecialties = initialUrl.specialties.length > 0;
  const initialLogo = useMemo(
    () => (hasDynamicSpecialties ? loadPreviewLogoData(initialUrl.brand) : null),
    [hasDynamicSpecialties, initialUrl.brand]
  );
  const initialLogoPalette = useMemo(
    () => (hasDynamicSpecialties ? loadPreviewLogoPalette(initialUrl.brand) : null),
    [hasDynamicSpecialties, initialUrl.brand]
  );
  const hasInitialUserIdentity = Boolean(initialUrl.brand?.trim()) || Boolean(initialLogo);

  const initialComposedConfig = useMemo<AppConfig>(() => {
    if (!hasDynamicSpecialties) {
      return initialUrl.brand
        ? sanitizeConfigForCustomBrand(defaultConfig, initialUrl.brand)
        : defaultConfig;
    }
    return composeSpecialtyAppConfig(defaultConfig, {
      specialties: initialUrl.specialties,
      venueMode: initialUrl.venue,
      brandName: initialUrl.brand,
      logoUrl: initialLogo,
      logoPalette: initialLogoPalette,
    });
  }, [
    hasDynamicSpecialties,
    initialUrl.specialties,
    initialUrl.venue,
    initialUrl.brand,
    initialLogo,
    initialLogoPalette,
  ]);

  const [config, setConfig] = useState<AppConfig>(initialComposedConfig);
  const [activeSample, setActiveSample] = useState<SampleKey>(initialUrl.sample);
  const [activeSpecialtyKey, setActiveSpecialtyKey] = useState<HeroDemoCategoryKey | null>(() => {
    if (initialUrl.specialties.length > 0) return initialUrl.specialties[0];
    if (
      initialUrl.sample === 'waqid' ||
      initialUrl.sample === 'seafood' ||
      initialUrl.sample === 'cafe' ||
      initialUrl.sample === 'gelato'
    ) {
      return initialUrl.sample;
    }
    return null;
  });
  const [activePreset, setActivePreset] = useState<string>(
    initialUrl.theme || initialComposedConfig.theme.preset
  );
  const [presetOverridden, setPresetOverridden] = useState(Boolean(initialUrl.theme));

  const dynamicStorageKey = hasDynamicSpecialties
    ? `${initialUrl.sample}__${initialUrl.specialties.join('-')}__${initialUrl.venue}`
    : initialUrl.sample;

  const [cartLines, setCartLines] = useState<CartLine[]>(() =>
    loadCartFromStorage(getTenantStorageKey(CART_STORAGE_KEY, dynamicStorageKey))
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadFavoritesFromStorage(getTenantStorageKey(FAVORITES_STORAGE_KEY, dynamicStorageKey))
  );
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [bookingService, setBookingService] = useState<MenuItem | null>(null);
  const [smhHub, setSmhHub] = useState<{ open: boolean; role: SmhHubRole; tab: SmhHubTab }>({
    open: initialUrl.openHub,
    role: initialUrl.hubRole,
    tab: initialUrl.hubTab,
  });
  const [smhPreviewMode, setSmhPreviewMode] = useState<boolean>(
    initialUrl.openHub && initialUrl.hubRole === 'agency'
  );
  const [agencyAccess, setAgencyAccess] = useState<boolean>(
    initialUrl.openHub && initialUrl.hubRole === 'agency'
  );
  const [hasLocalOverride, setHasLocalOverride] = useState<boolean>(() =>
    hasDynamicSpecialties ? false : Boolean(loadMerchantOverride(initialUrl.sample))
  );
  const [activeLogoPalette, setActiveLogoPalette] = useState<LogoPalette | null>(initialLogoPalette);
  const [lastEditedItemId, setLastEditedItemId] = useState<string | null>(null);
  const [highlightedMenuItemId, setHighlightedMenuItemId] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<ChallengeProgress>(() => {
    const base = createInitialChallengeState(
      initialUrl.theme || initialComposedConfig.theme.preset
    );
    if (initialUrl.startChallenge && hasInitialUserIdentity) {
      const acceptedBase: ChallengeProgress = { ...base, accepted: true, stage: 'hero' };
      return initialUrl.brand
        ? setChallengeBrandName(acceptedBase, initialUrl.brand)
        : acceptedBase;
    }
    return base;
  });
  const [challengeWelcomeOpen, setChallengeWelcomeOpen] = useState<boolean>(
    initialUrl.startChallenge && !hasInitialUserIdentity
  );
  const [challengeMinimized, setChallengeMinimized] = useState<boolean>(false);
  const [challengeShowRequest, setChallengeShowRequest] = useState<boolean>(false);
  const [seenPresetKeys, setSeenPresetKeys] = useState<string[]>(() => [
    initialUrl.theme || initialComposedConfig.theme.preset,
  ]);
  const [favoritePresetKeys, setFavoritePresetKeys] = useState<string[]>([]);
  const [cartAddCount, setCartAddCount] = useState(0);
  const [toast, setToast] = useState<string>('');
  const [utm, setUtm] = useState<Record<string, string>>(() =>
    captureAndGetUtm(initialUrl.sample)
  );

  const initialCustomer = useMemo(
    () => loadCustomerFromStorage(getTenantStorageKey(CUSTOMER_STORAGE_KEY, dynamicStorageKey)),
    [dynamicStorageKey]
  );
  const [hasSavedInfo, setHasSavedInfo] = useState<boolean>(() =>
    Boolean(initialCustomer?.name || initialCustomer?.phone || initialCustomer?.address)
  );

  const [form, setForm] = useState<CheckoutForm>(() => {
    const zoneExists = initialComposedConfig.delivery.zones?.some(
      (z) => z.id === initialCustomer?.zoneId
    );
    const paymentExists = initialComposedConfig.delivery.paymentMethods?.some(
      (p) => p.id === initialCustomer?.payment
    );
    return {
      mode: 'delivery',
      name: initialCustomer?.name || '',
      phone: initialCustomer?.phone || '',
      zoneId: zoneExists
        ? initialCustomer!.zoneId
        : initialComposedConfig.delivery.zones?.[0]?.id || '',
      address: initialCustomer?.address || '',
      payment: paymentExists
        ? initialCustomer!.payment
        : initialComposedConfig.delivery.paymentMethods?.[0]?.id || 'cash',
      note: '',
    };
  });

  // Load initial demo config from URL (?demo=...&specialties=...&venue=...&theme=...)
  useEffect(() => {
    if (hasDynamicSpecialties) {
      setConfig(initialComposedConfig);
      const nextTheme =
        initialUrl.theme && initialComposedConfig.theme.presets[initialUrl.theme]
          ? initialUrl.theme
          : initialComposedConfig.theme.preset;
      setActivePreset(nextTheme);
      setPresetOverridden(
        Boolean(initialUrl.theme && initialComposedConfig.theme.presets[initialUrl.theme])
      );
      setHasLocalOverride(false);
      return;
    }

    const targetSample = initialUrl.sample;
    const saved = loadMerchantOverride(targetSample);
    if (saved) {
      const nextSaved = initialUrl.brand
        ? sanitizeConfigForCustomBrand(saved, initialUrl.brand)
        : saved;
      setConfig(nextSaved);
      const nextTheme =
        initialUrl.theme && saved.theme?.presets?.[initialUrl.theme]
          ? initialUrl.theme
          : saved.theme?.preset || 'dark-grill';
      setActivePreset(nextTheme);
      setPresetOverridden(Boolean(initialUrl.theme && saved.theme?.presets?.[initialUrl.theme]));
      setHasLocalOverride(true);
      return;
    }

    const controller = new AbortController();
    const url = SMH_SAMPLE_URLS[targetSample] || '/config.json';
    fetch(url, { cache: 'no-cache', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.business && data.menu) {
          const baseLoaded = data as AppConfig;
          const loaded = initialUrl.brand
            ? sanitizeConfigForCustomBrand(baseLoaded, initialUrl.brand)
            : baseLoaded;
          setConfig(loaded);
          const nextTheme =
            initialUrl.theme && loaded.theme?.presets?.[initialUrl.theme]
              ? initialUrl.theme
              : loaded.theme?.preset || 'dark-grill';
          setActivePreset(nextTheme);
          setPresetOverridden(
            Boolean(initialUrl.theme && loaded.theme?.presets?.[initialUrl.theme])
          );
          const tenantCustomer = loadCustomerFromStorage(
            getTenantStorageKey(CUSTOMER_STORAGE_KEY, targetSample)
          );
          setForm((prev) => ({
            ...prev,
            name: tenantCustomer?.name || '',
            phone: tenantCustomer?.phone || '',
            address: tenantCustomer?.address || '',
            zoneId: loaded.delivery.zones?.some((z) => z.id === tenantCustomer?.zoneId)
              ? tenantCustomer!.zoneId
              : loaded.delivery.zones?.[0]?.id || '',
            payment: loaded.delivery.paymentMethods?.some((p) => p.id === tenantCustomer?.payment)
              ? tenantCustomer!.payment
              : loaded.delivery.paymentMethods?.[0]?.id || 'cash',
          }));
          setHasSavedInfo(
            Boolean(tenantCustomer?.name || tenantCustomer?.phone || tenantCustomer?.address)
          );
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setToast('تعذر تحميل بيانات النموذج — تم عرض النسخة الافتراضية');
          setTimeout(() => setToast(''), 2800);
        }
      });
    return () => controller.abort();
  }, [initialUrl.sample, initialUrl.theme]);

  const currentPreset =
    config.theme.presets[activePreset] ||
    config.theme.presets[config.theme.preset] ||
    Object.values(config.theme.presets)[0];
  const activeLayout: TemplateLayout = currentPreset?.layout || 'editorial';
  const isBookingMode = config.business.mode === 'booking';

  const sectionOrder = useMemo(() => {
    // Keep conversion-psychology section order locked on dynamic specialty previews
    // so switching visual styles only transforms palette, surfaces, and mood — never scrambles sections.
    if (hasDynamicSpecialties && Array.isArray(config.sections) && config.sections.length > 0) {
      return config.sections;
    }
    if (presetOverridden && currentPreset?.defaultSections?.length) {
      return currentPreset.defaultSections;
    }
    if (Array.isArray(config.sections) && config.sections.length > 0) {
      return config.sections;
    }
    if (Array.isArray(currentPreset?.defaultSections) && currentPreset.defaultSections.length > 0) {
      return currentPreset.defaultSections;
    }
    return DEFAULT_SECTIONS;
  }, [hasDynamicSpecialties, config.sections, currentPreset?.defaultSections, presetOverridden]);

  const availableSections = useMemo(
    () => getAvailableSections(config, sectionOrder),
    [config, sectionOrder]
  );
  const {
    activeId: activeSection,
    scrolled: headerScrolled,
    setActiveId: setActiveSection,
  } = useActiveSection(['top', ...sectionOrder]);
  const isWarmLogoHue =
    !initialLogoPalette ||
    initialLogoPalette.hue < 45 ||
    initialLogoPalette.hue >= 330;
  const showGrillAtmosphere =
    (activePreset === 'dark-grill' ||
      (activePreset === BRAND_AUTO_PRESET_KEY && isWarmLogoHue)) &&
    !isBookingMode &&
    (!hasDynamicSpecialties || initialUrl.specialties[0] === 'waqid');

  // Apply theme CSS variables synchronously — zero lag, never re-inits tracking or fires ViewContent
  useEffect(() => {
    applyThemeCssVariables(activePreset, config);
  }, [activePreset, config.theme]);

  // Apply SEO meta & initialize tracking only when the active business/demo changes
  useEffect(() => {
    const presetObj =
      config.theme.presets[activePreset] ||
      config.theme.presets[config.theme.preset] ||
      Object.values(config.theme.presets)[0];
    applySeoAndThemeMeta(config, presetObj);
    initTracking(config.tracking || {});
    trackEvent('ViewContent', { content_name: config.business.name });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.business.name, config.seo?.title, activeSample]);

  // Persist cart & favorites isolated per tenant (or dynamic combo session)
  const persistStorageKey =
    hasDynamicSpecialties && activeSample === initialUrl.sample ? dynamicStorageKey : activeSample;

  useEffect(() => {
    saveCartToStorage(cartLines, getTenantStorageKey(CART_STORAGE_KEY, persistStorageKey));
  }, [cartLines, persistStorageKey]);

  useEffect(() => {
    saveFavoritesToStorage(favorites, getTenantStorageKey(FAVORITES_STORAGE_KEY, persistStorageKey));
  }, [favorites, persistStorageKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const openStatus = useMemo(
    () => getOpenStatus(config.business.workingHours),
    [config.business.workingHours]
  );

  const totals = useMemo(
    () =>
      calculateCartTotals(cartLines, {
        deliveryConfig: config.delivery,
        mode: form.mode,
        zoneId: form.zoneId,
        promoCode: appliedPromo,
        promoCodes: config.offers?.promoCodes || [],
        freeDeliveryBasis: 'afterDiscount',
      }),
    [cartLines, config.delivery, config.offers?.promoCodes, form.mode, form.zoneId, appliedPromo]
  );

  const itemQtyById = useMemo(() => {
    const map: Record<string, number> = {};
    cartLines.forEach((line) => {
      map[line.id] = (map[line.id] || 0) + line.qty;
    });
    return map;
  }, [cartLines]);

  const handleToggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      const next = toggleFavoriteId(prev, itemId);
      const added = next.length > prev.length;
      showToast(added ? 'اتضاف للمفضلة ♥' : 'اتشال من المفضلة');
      return next;
    });
  };

  const handleScrollToFavorites = () => {
    setShowFavoritesOnly(true);
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpdateForm = (patch: Partial<CheckoutForm>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      saveCustomerToStorage(next, getTenantStorageKey(CUSTOMER_STORAGE_KEY, activeSample));
      return next;
    });
  };

  const handleClearSavedInfo = () => {
    clearCustomerStorage(getTenantStorageKey(CUSTOMER_STORAGE_KEY, activeSample));
    setHasSavedInfo(false);
    setForm((prev) => ({
      ...prev,
      name: '',
      phone: '',
      address: '',
      note: '',
    }));
    showToast('تم مسح البيانات المحفوظة');
  };

  const handleQuickAddItem = (item: MenuItem) => {
    if (!canAddItem(item)) return;
    const defaultSize = item.sizes && item.sizes.length > 0 ? item.sizes[0] : null;
    setCartLines((prev) => addToCart(prev, { item, qty: 1, size: defaultSize }));
    setCartAddCount((n) => n + 1);
    trackEvent('AddToCart', {
      content_name: item.name,
      content_ids: [item.id],
      value: defaultSize?.price || item.price,
      currency: config.business.currency || 'EGP',
    });
    showToast(`تمت إضافة ${item.name} للسلة`);
  };

  const handleSelectItem = (item: MenuItem) => {
    if (!canAddItem(item)) return;
    if (isBookingMode) {
      setBookingService(item);
      return;
    }
    if (itemNeedsModal(item)) {
      setSelectedItem(item);
      return;
    }
    handleQuickAddItem(item);
  };

  const handleInspectItem = (item: MenuItem) => {
    if (isBookingMode) {
      if (canAddItem(item)) setBookingService(item);
      return;
    }
    setSelectedItem(item);
  };

  const handleConfirmModal = ({
    item,
    size,
    addons,
    note,
    qty,
  }: {
    item: MenuItem;
    size: MenuSize | null;
    addons: MenuAddon[];
    note: string;
    qty: number;
  }) => {
    setCartLines((prev) => addToCart(prev, { item, qty, size, addons, note }));
    setCartAddCount((n) => n + 1);
    trackEvent('AddToCart', {
      content_name: item.name,
      content_ids: [item.id],
      value: (size?.price || item.price) * qty,
      currency: config.business.currency || 'EGP',
    });
    showToast(`تمت إضافة ${item.name} للسلة`);
  };

  const handleAddCombo = (combo: OfferCombo) => {
    if (isBookingMode) {
      setBookingService({
        id: combo.id,
        categoryId: 'offer',
        name: combo.name,
        desc: combo.desc,
        price: combo.price,
      });
      return;
    }
    setCartLines((prev) =>
      addToCart(prev, {
        item: { id: combo.id, name: combo.name, price: combo.price, image: combo.image || '' },
        qty: 1,
        isCombo: true,
      })
    );
    setCartAddCount((n) => n + 1);
    trackEvent('AddToCart', {
      content_name: combo.name,
      content_ids: [combo.id],
      value: combo.price,
      currency: config.business.currency || 'EGP',
    });
    showToast(`تمت إضافة ${combo.name} للسلة`);
    setIsCartOpen(true);
  };

  const handleStartOrder = () => {
    if (isBookingMode) {
      const firstBookable = config.menu.items.find((i) => canAddItem(i)) || null;
      if (firstBookable) {
        setBookingService(firstBookable);
      } else {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (cartLines.length > 0) {
      setIsCartOpen(true);
    } else {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSwitchPreset = (preset: string) => {
    setActivePreset(preset);
    setPresetOverridden(true);
    setSeenPresetKeys((prev) => (prev.includes(preset) ? prev : [...prev, preset]));
    syncBrowserUrl(activeSample, preset);
    setChallenge((prev) =>
      prev.accepted ? recordStyleSwitch(prev, preset) : { ...prev, currentPreset: preset }
    );
  };

  const handleResetSeenPresets = () => {
    setSeenPresetKeys([activePreset]);
  };

  const handleToggleFavoritePreset = (presetKey: string) => {
    setFavoritePresetKeys((prev) =>
      prev.includes(presetKey)
        ? prev.filter((k) => k !== presetKey)
        : [...prev, presetKey]
    );
  };

  const handleInspectMenuLiveFromAny = () => {
    setSmhHub((prev) => ({ ...prev, open: false }));
    setChallengeMinimized(true);
    const targetId = lastEditedItemId;
    if (targetId) {
      setHighlightedMenuItemId(targetId);
      window.setTimeout(() => {
        setHighlightedMenuItemId((prev) => (prev === targetId ? null : prev));
      }, 4500);
    }
    window.setTimeout(() => {
      if (targetId) {
        const el = document.querySelector(`[data-menu-item-id="${targetId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
  };

  const handleOpenIdentityEditor = () => {
    setSmhHub((prev) => ({ ...prev, open: false }));
    setChallengeMinimized(false);
    setChallengeWelcomeOpen(true);
  };

  const handleOpenChallenge = () => {
    setSmhHub((prev) => ({ ...prev, open: false }));
    setIsCartOpen(false);
    setSelectedItem(null);
    setBookingService(null);
    setChallengeShowRequest(false);
    const base = createInitialChallengeState(activePreset);
    const preservedName = (
      challenge.customBrandName ||
      (hasInitialUserIdentity && activeSample === initialUrl.sample
        ? initialUrl.brand || config.business.name
        : '')
    ).trim();
    setChallenge(preservedName ? setChallengeBrandName(base, preservedName) : base);
    setChallengeMinimized(false);
    setChallengeWelcomeOpen(true);
  };

  const handleAcceptChallenge = (
    customBrandName?: string,
    logoPayload?: ChallengeLogoPayload
  ) => {
    const cleanName = (customBrandName || '').trim();
    const wasAlreadyAccepted = challenge.accepted;
    setChallengeWelcomeOpen(false);
    setChallengeMinimized(false);
    setChallengeShowRequest(false);
    setSmhHub((prev) => ({ ...prev, open: false }));

    if (cleanName || logoPayload) {
      setConfig((prev) => {
        let next = prev;
        if (cleanName) {
          next = applyMerchantBusinessPatch(next, { name: cleanName });
        }
        if (logoPayload) {
          if (logoPayload.dataUrl) {
            next = {
              ...next,
              business: {
                ...next.business,
                logo: logoPayload.dataUrl,
                logoSurface: logoPayload.palette?.logoSurface || 'transparent',
              },
            };
            if (logoPayload.palette) {
              const autoPreset = buildLogoThemePreset(logoPayload.palette);
              next = {
                ...next,
                theme: {
                  ...next.theme,
                  presets: {
                    ...next.theme.presets,
                    [BRAND_AUTO_PRESET_KEY]: autoPreset,
                  },
                },
              };
            }
          } else {
            next = {
              ...next,
              business: {
                ...next.business,
                logo: undefined,
                logoSurface: undefined,
              },
            };
          }
        }
        return next;
      });
    }

    if (logoPayload) {
      if (logoPayload.dataUrl) {
        savePreviewLogoData(logoPayload.dataUrl, cleanName || null);
        savePreviewLogoPalette(logoPayload.palette, cleanName || null);
        setActiveLogoPalette(logoPayload.palette);
        if (logoPayload.palette) {
          setActivePreset(BRAND_AUTO_PRESET_KEY);
        }
      } else {
        savePreviewLogoData(null, cleanName || null);
        savePreviewLogoPalette(null, cleanName || null);
        setActiveLogoPalette(null);
      }
    } else if (cleanName && config.business.logo) {
      // Keep uploaded logo & palette bound to the newly updated brand name across mode switches
      savePreviewLogoData(config.business.logo, cleanName);
      savePreviewLogoPalette(activeLogoPalette, cleanName);
    }

    if (cleanName && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('brand', cleanName);
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}${window.location.hash}`);
    }

    if (wasAlreadyAccepted) {
      setChallenge((prev) => (cleanName ? setChallengeBrandName(prev, cleanName) : prev));
    } else {
      const baseState: ChallengeProgress = {
        ...createInitialChallengeState(activePreset),
        accepted: true,
        stage: 'hero',
      };
      setChallenge(cleanName ? setChallengeBrandName(baseState, cleanName) : baseState);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (cleanName && logoPayload?.dataUrl) {
      showToast(`تم تطبيق اسم «${cleanName}» واللوجو حي على المعاينة ✓`);
    } else if (cleanName) {
      showToast(`تم تطبيق اسم «${cleanName}» حي على المعاينة ✓`);
    } else if (logoPayload?.dataUrl) {
      showToast('تم تطبيق اللوجو على المعاينة حي ✓');
    }
  };

  const handleInlineEditBrandName = (nextName: string) => {
    const clean = nextName.trim().slice(0, 48);
    if (!clean) return;
    setConfig((prev) => applyMerchantBusinessPatch(prev, { name: clean }));
    setChallenge((prev) => setChallengeBrandName(prev, clean));
    if (config.business.logo) {
      savePreviewLogoData(config.business.logo, clean);
      savePreviewLogoPalette(activeLogoPalette, clean);
    }
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('brand', clean);
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}${window.location.hash}`);
    }
    showToast(`تم تحديث الاسم إلى «${clean}» ✓`);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash === '#menu') {
      const timer = window.setTimeout(() => {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const handleTestCustomerOrderFromChallenge = () => {
    setChallenge((prev) => recordOrderTest(prev));
    setChallengeMinimized(true);
    const firstWithModifiers =
      config.menu.items.find(
        (i) => canAddItem(i) && ((i.addons?.length || 0) > 0 || (i.sizes?.length || 0) > 0)
      ) || null;
    const firstAvailable =
      firstWithModifiers || config.menu.items.find((i) => canAddItem(i)) || null;
    const vocab = getChallengeVocabulary(config.business.businessType, config.business.mode);
    if (isBookingMode) {
      if (firstAvailable) {
        setBookingService(firstAvailable);
        showToast(vocab.orderToast);
      } else {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (firstAvailable) {
      setSelectedItem(firstAvailable);
      showToast(vocab.orderToast);
    } else {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenProjectRequestFromHub = () => {
    setSmhHub((prev) => ({ ...prev, open: false }));
    setChallengeWelcomeOpen(false);
    setChallengeMinimized(false);
    setChallengeShowRequest(true);
    setChallenge((prev) => ({
      ...prev,
      accepted: true,
      stage: 'victory',
    }));
  };

  const handleGoToChallengeStage = (stage: ChallengeStageId) => {
    setChallengeShowRequest(false);
    setChallenge((prev) => ({ ...prev, stage }));
    setChallengeMinimized(false);
    if (stage === 'hero' || stage === 'style') {
      setSmhHub((prev) => ({ ...prev, open: false }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (stage === 'menu') {
      setSmhHub({ open: true, role: 'merchant', tab: 'menu' });
    } else if (stage === 'qr') {
      setSmhHub({ open: true, role: 'merchant', tab: 'qr' });
    } else if (stage === 'victory') {
      setSmhHub((prev) => ({ ...prev, open: false }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCloseChallenge = () => {
    setChallengeWelcomeOpen(false);
    setChallengeMinimized(false);
    setChallengeShowRequest(false);
    setChallenge((prev) => ({ ...prev, accepted: false, dismissed: true, stage: 'hero' }));
  };

  const handleDownloadChallengeConfig = () => {
    const blob = new Blob([serializeConfigForDownload(config)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `config-${activeSample}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`تم حفظ نسخة من تعديلات «${config.business.name}» على جهازك ✓`);
  };

  const handleQuickChallengeEditPrice = () => {
    const targetItem = config.menu.items[0];
    if (!targetItem) return;
    const oldPrice = targetItem.sizes?.[0]?.price ?? targetItem.price;
    const nextPrice = oldPrice + 10;
    const patched = applyMerchantItemPatch(config, targetItem.id, { price: nextPrice });
    const nextConfig: AppConfig = {
      ...patched,
      theme: {
        ...patched.theme,
        preset: activePreset,
      },
    };
    const currencyLabel = config.business.currencyLabel || 'ج';
    handleApplyMerchantConfig(nextConfig, true);
    setLastEditedItemId(targetItem.id);
    setChallenge((prev) =>
      recordMenuSaved(
        prev,
        targetItem.name,
        `${oldPrice} ${currencyLabel} ← ${nextPrice} ${currencyLabel}`
      )
    );
    showToast(
      `✓ اتعدّل «${targetItem.name}» من ${oldPrice} إلى ${nextPrice} ${currencyLabel} — اضغط «شوف السعر» لرؤيته في المنيو!`
    );
  };

  const handleChallengeSelectSpecialty = (specKey: HeroDemoCategoryKey) => {
    const meta = DEMO_CATEGORIES.find((c) => c.key === specKey);
    const preservedName = (challenge.customBrandName || '').trim();
    const preservedLogo = config.business.logo || null;
    const composed = composeSpecialtyAppConfig(defaultConfig, {
      specialties: [specKey],
      venueMode: specKey === 'cafe' || specKey === 'gelato' ? 'cafe' : 'restaurant',
      brandName: preservedName || undefined,
      logoUrl: preservedLogo,
      logoPalette: activeLogoPalette,
    });
    const nextPreset = composed.theme.preset;
    const nextSample: SampleKey = meta?.previewSample || 'waqid';
    setConfig(composed);
    setHasLocalOverride(false);
    setActiveSample(nextSample);
    setActiveSpecialtyKey(specKey);
    setActivePreset(nextPreset);
    setPresetOverridden(false);
    setCartLines([]);
    setShowFavoritesOnly(false);
    setAppliedPromo('');
    setSelectedItem(null);
    setBookingService(null);
    setIsCartOpen(false);
    const base = createInitialChallengeState(nextPreset);
    setChallenge(preservedName ? setChallengeBrandName(base, preservedName) : base);
    setSeenPresetKeys([nextPreset]);
    setChallengeMinimized(false);
    setChallengeWelcomeOpen(true);
  };

  const handleChallengeSwitchSample = async (sample: SampleKey) => {
    await handleSwitchSample(sample, undefined, true);
    setActiveSpecialtyKey(null);
    setChallenge(createInitialChallengeState(getSmhProduct(sample).defaultPreset));
    setSeenPresetKeys([getSmhProduct(sample).defaultPreset]);
    setChallengeMinimized(false);
    setChallengeWelcomeOpen(true);
  };

  const handleSwitchSample = async (
    sample: SampleKey,
    themeKey?: string,
    fromChallenge = false
  ) => {
    const url = SMH_SAMPLE_URLS[sample] || '/config.json';
    try {
      const saved = loadMerchantOverride(sample);
      const next = saved
        ? saved
        : await fetch(url, { cache: 'no-cache' }).then((res) =>
            res.ok ? (res.json() as Promise<AppConfig>) : null
          );
      if (!next) {
        showToast('تعذر تحميل ملف النموذج المختار');
        return;
      }
      const nextPreset =
        themeKey && next.theme?.presets?.[themeKey]
          ? themeKey
          : next.theme?.preset || 'dark-grill';

      const nextCart = loadCartFromStorage(getTenantStorageKey(CART_STORAGE_KEY, sample));
      const nextFavs = loadFavoritesFromStorage(getTenantStorageKey(FAVORITES_STORAGE_KEY, sample));
      const nextCustomer = loadCustomerFromStorage(
        getTenantStorageKey(CUSTOMER_STORAGE_KEY, sample)
      );

      setConfig(next);
      setHasLocalOverride(Boolean(saved));
      setActiveSample(sample);
      setActivePreset(nextPreset);
      setPresetOverridden(Boolean(themeKey && next.theme?.presets?.[themeKey]));
      setCartLines(nextCart);
      setFavorites(nextFavs);
      setUtm(captureAndGetUtm(sample));
      setShowFavoritesOnly(false);
      setAppliedPromo('');
      setSelectedItem(null);
      setBookingService(null);
      setIsCartOpen(false);
      setForm({
        mode: 'delivery',
        name: nextCustomer?.name || '',
        phone: nextCustomer?.phone || '',
        address: nextCustomer?.address || '',
        zoneId: next.delivery.zones?.some((z) => z.id === nextCustomer?.zoneId)
          ? nextCustomer!.zoneId
          : next.delivery.zones?.[0]?.id || '',
        payment: next.delivery.paymentMethods?.some((p) => p.id === nextCustomer?.payment)
          ? nextCustomer!.payment
          : next.delivery.paymentMethods?.[0]?.id || 'cash',
        note: '',
      });
      setHasSavedInfo(
        Boolean(nextCustomer?.name || nextCustomer?.phone || nextCustomer?.address)
      );
      syncBrowserUrl(sample, nextPreset);
      setSmhHub((prev) => ({ ...prev, open: false }));
      if (!fromChallenge && agencyAccess) {
        setSmhPreviewMode(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`معاينة نموذج: ${next.business.name}`);
    } catch {
      showToast('حصل خطأ أثناء تحميل النموذج — حاول تاني');
    }
  };

  const handleOpenSampleInMerchant = async (sample: SampleKey) => {
    const url = SMH_SAMPLE_URLS[sample] || '/config.json';
    try {
      const saved = loadMerchantOverride(sample);
      const next = saved
        ? saved
        : await fetch(url, { cache: 'no-cache' }).then((res) =>
            res.ok ? (res.json() as Promise<AppConfig>) : null
          );
      if (!next) {
        showToast('تعذر تحميل بيانات المحل المختار');
        return;
      }
      const nextPreset = next.theme?.preset || 'dark-grill';
      setConfig(next);
      setHasLocalOverride(Boolean(saved));
      setActiveSample(sample);
      setActivePreset(nextPreset);
      setPresetOverridden(false);
      setCartLines(loadCartFromStorage(getTenantStorageKey(CART_STORAGE_KEY, sample)));
      setFavorites(loadFavoritesFromStorage(getTenantStorageKey(FAVORITES_STORAGE_KEY, sample)));
      setUtm(captureAndGetUtm(sample));
      setSmhPreviewMode(true);
      setSmhHub({ open: true, role: 'merchant', tab: 'overview' });
    } catch {
      showToast('حصل خطأ أثناء فتح لوحة العميل');
    }
  };

  const handleOpenSmhHub = (tab: SmhHubTab = 'showcase', role: SmhHubRole = 'agency') => {
    const isAgency = role === 'agency';
    setAgencyAccess(isAgency);
    setSmhPreviewMode(isAgency);
    setSmhHub({ open: true, role, tab });
  };

  const handleApplyMerchantConfig = (next: AppConfig, persistLocally = false): boolean => {
    const presetChangedInConfig = next.theme?.preset && next.theme.preset !== config.theme?.preset;
    setConfig(next);
    if (presetChangedInConfig) {
      setActivePreset(next.theme.preset);
    }
    let savedOk = true;
    if (persistLocally) {
      savedOk = saveMerchantOverride(activeSample, next);
      setHasLocalOverride(savedOk);
    }
    showToast(
      savedOk
        ? 'تم تحديث المنيو والأسعار فوراً ✓'
        : 'اتطبّقت مؤقتاً — حمّل config.json لأن مساحة المتصفح امتلأت'
    );
    return savedOk;
  };

  const handleResetMerchantConfig = async () => {
    clearMerchantOverride(activeSample);
    setHasLocalOverride(false);
    const url = SMH_SAMPLE_URLS[activeSample] || '/config.json';
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        const fresh = (await res.json()) as AppConfig;
        setConfig(fresh);
        setActivePreset(fresh.theme?.preset || 'dark-grill');
      } else {
        showToast('تعذر استعادة الملف الأصلي');
      }
    } catch {
      setConfig(defaultConfig);
      showToast('تم الرجوع للنسخة الافتراضية');
    }
    showToast('تمت استعادة البيانات الأصلية');
  };

  const renderSection = (key: string) => {
    switch (key) {
      case 'hero':
        return (
          <div key="hero">
            <Hero
              config={config}
              layout={activeLayout}
              activePreset={activePreset}
              isOpen={openStatus.isOpen}
              showGrillAtmosphere={showGrillAtmosphere}
              availableSections={availableSections}
              onStartOrder={handleStartOrder}
              onEditBrandName={showSmhReturnBanner ? handleInlineEditBrandName : undefined}
            />
            <SmartBasketCard
              config={config}
              lines={cartLines}
              subtotal={totals.subtotal}
              freeOver={totals.freeOver}
              isFreeDelivery={totals.isFreeDelivery}
              remainingForFreeDelivery={totals.remainingForFreeDelivery}
              freeDeliveryProgress={totals.freeDeliveryProgress}
              favoriteCount={favorites.filter((id) => config.menu.items.some((i) => i.id === id)).length}
              selectedZoneId={form.zoneId}
              onChangeZone={(zoneId) => {
                handleUpdateForm({ zoneId });
                const zone = config.delivery.zones.find((z) => z.id === zoneId);
                if (zone) showToast(`تم تحديث المنطقة: ${zone.name} (${zone.eta})`);
              }}
              onOpenCart={() => setIsCartOpen(true)}
              onScrollToFavorites={handleScrollToFavorites}
            />
          </div>
        );
      case 'trust':
        return <TrustBar key="trust" config={config} />;
      case 'featured':
        return (
          <FeaturedSection
            key="featured"
            config={config}
            layout={activeLayout}
            itemQtyById={itemQtyById}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            onInspectItem={handleInspectItem}
          />
        );
      case 'menu':
        return (
          <MenuSection
            key="menu"
            config={config}
            layout={activeLayout}
            itemQtyById={itemQtyById}
            favorites={favorites}
            showFavoritesOnly={showFavoritesOnly}
            onToggleFavoritesOnly={setShowFavoritesOnly}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            onInspectItem={handleInspectItem}
            highlightedItemId={highlightedMenuItemId}
          />
        );
      case 'offers':
        return (
          <OffersSection
            key="offers"
            config={config}
            layout={activeLayout}
            onAddCombo={handleAddCombo}
          />
        );
      case 'story':
        return <StorySection key="story" config={config} />;
      case 'reviews':
        return <ReviewsSection key="reviews" config={config} />;
      case 'delivery':
        return <DeliverySection key="delivery" config={config} isOpen={openStatus.isOpen} />;
      case 'faq':
        return <FaqSection key="faq" config={config} />;
      default:
        return null;
    }
  };

  const activeBackdropMode: 'dark' | 'light' =
    currentPreset?.mode === 'light' ? 'light' : 'dark';

  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ backgroundColor: 'var(--t-bg)', color: 'var(--t-ink)' }}
    >
      {showSmhReturnBanner && onBackToSite && (
        <PreviewTierBanner
          tier={tierContext}
          onBackToSite={onBackToSite}
          onSwitchToCampaign={onSwitchToCampaign}
        />
      )}
      <AnnouncementBar config={config} availableSections={availableSections} />
      <Header
        config={config}
        layout={activeLayout}
        backdropMode={activeBackdropMode}
        itemCount={totals.itemCount}
        isOpen={openStatus.isOpen}
        activeSection={activeSection}
        scrolled={headerScrolled}
        availableSections={availableSections}
        onNavigate={setActiveSection}
        onOpenCart={isBookingMode ? handleStartOrder : () => setIsCartOpen(true)}
      />

      <main key={activeSample}>{sectionOrder.map(renderSection)}</main>

      <Footer
        config={config}
        activePreset={activePreset}
        backdropMode={activeBackdropMode}
        showGrillAtmosphere={showGrillAtmosphere}
        availableSections={availableSections}
        onStartOrder={handleStartOrder}
        onOpenSmhHub={handleOpenSmhHub}
      />

      {!isBookingMode && (
        <StickyCartBar
          config={config}
          itemCount={totals.itemCount}
          subtotal={totals.subtotal}
          freeOver={totals.freeOver}
          freeDeliveryProgress={totals.freeDeliveryProgress}
          isFreeDelivery={totals.isFreeDelivery}
          remainingForFreeDelivery={totals.remainingForFreeDelivery}
          cartAddCount={cartAddCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      <MobileBottomNav
        config={config}
        itemCount={totals.itemCount}
        hasCartBar={!isBookingMode && totals.itemCount > 0}
        activeSection={activeSection}
        availableSections={availableSections}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <FloatingWhatsApp
        config={config}
        hasCartItems={!isBookingMode && totals.itemCount > 0}
        cartAddCount={cartAddCount}
        scrolled={headerScrolled}
      />

      <ItemOptionsModal
        config={config}
        layout={activeLayout}
        item={selectedItem}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onQuickAddRelated={handleQuickAddItem}
        onSelectRelated={(rel) => setSelectedItem(rel)}
        onClose={() => setSelectedItem(null)}
        onConfirm={handleConfirmModal}
      />

      <BookingModal
        config={config}
        service={bookingService}
        savedName={form.name}
        savedPhone={form.phone}
        utm={utm}
        onClose={() => setBookingService(null)}
        onPersistContact={(name, phone) => {
          handleUpdateForm({ name, phone });
          setHasSavedInfo(true);
        }}
      />

      {!isBookingMode && (
        <CartDrawer
          isOpen={isCartOpen}
          config={config}
          layout={activeLayout}
          lines={cartLines}
          form={form}
          appliedPromo={appliedPromo}
          hasSavedInfo={hasSavedInfo}
          utm={utm}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={(key, delta) => setCartLines((prev) => updateLineQty(prev, key, delta))}
          onUpdateNote={(key, note) => setCartLines((prev) => updateLineNote(prev, key, note))}
          onRemoveLine={(key) => setCartLines((prev) => removeLine(prev, key))}
          onUpdateForm={handleUpdateForm}
          onClearSavedInfo={handleClearSavedInfo}
          onApplyPromo={setAppliedPromo}
          onQuickAdd={handleQuickAddItem}
          onCustomizeItem={(item) => {
            setIsCartOpen(false);
            setSelectedItem(item);
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="anim-toast-in glass-surface fixed top-[6.75rem] left-1/2 z-50 max-w-[calc(100vw-2rem)] border px-5 py-2.5 text-center text-sm font-semibold shadow-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--t-surface-elevated) 92%, transparent)',
            borderColor: 'var(--t-accent)',
            color: 'var(--t-ink)',
            borderRadius: '9999px',
          }}
        >
          {toast}
        </div>
      )}

      {/* Discreet Owner Challenge launcher + optional SMH return chip */}
      {!smhHub.open &&
        !challenge.accepted &&
        !challengeWelcomeOpen &&
        !isCartOpen &&
        !selectedItem &&
        !bookingService &&
        tierContext !== 'launch' && (
          <div
            className={`fixed right-3 z-30 flex flex-col items-end gap-2 transition-[opacity,transform] duration-300 md:right-4 ${
              !isBookingMode && totals.itemCount > 0 ? 'bottom-20' : 'bottom-[4.25rem] md:bottom-5'
            } ${
              headerScrolled || (!isBookingMode && totals.itemCount > 0)
                ? 'translate-y-0 opacity-100 pointer-events-auto'
                : 'translate-y-2 opacity-0 pointer-events-none md:translate-y-0 md:opacity-100 md:pointer-events-auto'
            }`}
          >
            {(computeChallengeSummary(challenge).milestonesDone > 0 ||
              Boolean(challenge.customBrandName)) && (
              <button
                type="button"
                onClick={handleOpenProjectRequestFromHub}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#e2c278] px-3.5 text-xs font-extrabold text-[#111214] shadow-[0_10px_28px_rgba(226,194,120,0.28)] transition hover:bg-[#ecd08b] active:scale-[0.985] md:px-4"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="whitespace-nowrap">ملخص طلبي من SMH</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenChallenge}
              data-testid="floating-challenge-btn"
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#0d1016]/95 px-3.5 text-xs font-semibold text-zinc-100 shadow-[0_12px_32px_rgba(0,0,0,0.48)] transition hover:border-[#e2c278]/60 hover:text-white active:scale-[0.985] md:min-h-[42px] md:gap-2 md:px-4"
            >
              <Trophy className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
              <span className="whitespace-nowrap md:hidden">تحدي المالك</span>
              <span className="hidden whitespace-nowrap md:inline">
                {getChallengeLauncherLabel(config.business.businessType, config.business.mode)}
              </span>
            </button>

            {smhPreviewMode && (
              <button
                type="button"
                onClick={() => setSmhHub((prev) => ({ ...prev, open: true }))}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-slate-600/80 bg-[#0f172a]/95 px-3.5 text-xs font-bold text-slate-200 shadow-lg backdrop-blur-sm transition hover:bg-[#1e293b]"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span className="whitespace-nowrap">العودة للوحة SMH</span>
              </button>
            )}
          </div>
        )}

      <SmhControlHub
        isOpen={smhHub.open}
        initialRole={smhHub.role}
        initialTab={smhHub.tab}
        config={config}
        activeSample={activeSample}
        activePreset={activePreset}
        hasLocalOverride={hasLocalOverride}
        challengeActive={challenge.accepted && challenge.stage !== 'victory' && !challengeMinimized}
        allowAgencySwitch={agencyAccess && !challenge.accepted}
        onClose={() => setSmhHub((prev) => ({ ...prev, open: false }))}
        onPreviewSample={handleSwitchSample}
        onOpenSampleInMerchant={handleOpenSampleInMerchant}
        onSwitchPreset={handleSwitchPreset}
        seenPresetKeys={seenPresetKeys}
        favoritePresetKeys={favoritePresetKeys}
        onToggleFavoritePreset={handleToggleFavoritePreset}
        onResetSeenPresets={handleResetSeenPresets}
        onInspectMenuLive={handleInspectMenuLiveFromAny}
        onApplyConfig={handleApplyMerchantConfig}
        onResetConfig={handleResetMerchantConfig}
        onMenuSaved={(itemName, detail, itemId) => {
          if (itemId) setLastEditedItemId(itemId);
          setChallenge((prev) => (prev.accepted ? recordMenuSaved(prev, itemName, detail) : prev));
        }}
        onQrAction={() =>
          setChallenge((prev) => (prev.accepted ? recordQrAction(prev) : prev))
        }
        onStartChallenge={handleOpenChallenge}
        onRequestProject={handleOpenProjectRequestFromHub}
        specialties={hasDynamicSpecialties && activeSample === initialUrl.sample ? initialUrl.specialties : undefined}
        venue={hasDynamicSpecialties && activeSample === initialUrl.sample ? initialUrl.venue : undefined}
        brand={challenge.customBrandName || (hasDynamicSpecialties && activeSample === initialUrl.sample ? initialUrl.brand : undefined)}
      />

      <OwnerChallengeGuide
        config={config}
        activeSample={activeSample}
        activePreset={activePreset}
        state={challenge}
        welcomeOpen={challengeWelcomeOpen}
        minimized={challengeMinimized}
        hasCartBar={!isBookingMode && totals.itemCount > 0}
        hubOpen={smhHub.open}
        firstEditableItemName={config.menu.items[0]?.name}
        initialShowRequest={challengeShowRequest}
        isCustomizedPreview={
          hasInitialUserIdentity ||
          Boolean(challenge.customBrandName) ||
          Boolean(config.business.logo)
        }
        hasUserIdentity={
          hasInitialUserIdentity ||
          Boolean(challenge.customBrandName) ||
          Boolean(config.business.logo)
        }
        logoPalette={activeLogoPalette}
        presetBrandName={
          hasInitialUserIdentity && activeSample === initialUrl.sample
            ? (initialUrl.brand || config.business.name)
            : undefined
        }
        onAcceptChallenge={handleAcceptChallenge}
        onOpenIdentityEditor={handleOpenIdentityEditor}
        onDismissWelcome={() => setChallengeWelcomeOpen(false)}
        onCloseChallenge={handleCloseChallenge}
        onToggleMinimize={() => setChallengeMinimized((m) => !m)}
        onGoToStage={handleGoToChallengeStage}
        onSwitchPreset={handleSwitchPreset}
        seenPresetKeys={seenPresetKeys}
        favoritePresetKeys={favoritePresetKeys}
        onToggleFavoritePreset={handleToggleFavoritePreset}
        onResetSeenPresets={handleResetSeenPresets}
        onQuickEditPrice={handleQuickChallengeEditPrice}
        onTestCustomerOrder={handleTestCustomerOrderFromChallenge}
        onInspectMenuLive={handleInspectMenuLiveFromAny}
        onScrollToMenu={() => {
          document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onSwitchSample={handleChallengeSwitchSample}
        activeSpecialty={activeSpecialtyKey}
        selectedSpecialties={
          hasDynamicSpecialties && activeSample === initialUrl.sample
            ? initialUrl.specialties
            : undefined
        }
        onSelectSpecialty={handleChallengeSelectSpecialty}
        onDownloadConfig={handleDownloadChallengeConfig}
        onRestartChallenge={handleOpenChallenge}
        onFinishAndViewSite={handleCloseChallenge}
      />

      <OfflineIndicator message={config.ui.offlineBanner} />
    </div>
  );
}
