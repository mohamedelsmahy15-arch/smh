import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  Beef,
  Bike,
  CalendarClock,
  Check,
  CheckCheck,
  Clock,
  Coffee,
  Copy,
  Drumstick,
  Fish,
  Flame,
  IceCreamCone,
  ImagePlus,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Minus,
  Moon,
  Pencil,
  Pizza,
  Plus,
  Sandwich,
  Search,
  ShoppingBag,
  SignalHigh,
  Store,
  Sun,
  Tag,
  Trash2,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import {
  DEFAULT_HERO_SPECIALTY,
  DEMO_CATEGORIES,
  DEMO_FREE_DELIVERY_THRESHOLD,
  DEMO_MENU_ITEMS,
  filterDemoMenuItems,
  formatLiveClock,
  getDemoCategoryMeta,
  getDemoItemsForCategory,
  getDemoItemsForSubTab,
  getSearchableItemsForSelection,
  getSmartUpsellsForCart,
  getVenueModeLabel,
  type DemoMenuItem,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import {
  DEMO_BRANCHES,
  addItemToDemoCart,
  buildAgencyInquiryFromDemo,
  buildCampaignDemoOffer,
  buildCampaignDemoOffersList,
  buildDemoWhatsAppOrderPreview,
  clearDemoCart,
  formatDemoPrice,
  getDemoCartCount,
  getDemoCartTotal,
  getDemoDeliveryFeeRange,
  getDemoFreeDeliveryProgress,
  getHonestEndOfDayCountdown,
  removeDemoCartItem,
  updateDemoCartQuantity,
  type DemoCartEntry,
  type DemoOrderType,
} from '../../utils/smhDemoCart';
import { captureAndGetUtm, formatUtmLabel } from '../../../js/whatsapp.js';
import { buildSmhWhatsAppUrl, type SmhLang } from '../../utils/smhSite';
import {
  getLogoContainerStyle,
  pickReadableAccentForSurface,
  pickReadableInk,
  type LogoPalette,
} from '../../utils/smhLogoTheme';

interface SmhLivePhonePreviewProps {
  lang: SmhLang;
  venueMode: VenueMode;
  selectedCategories: HeroDemoCategoryKey[];
  brandName: string;
  logoUrl?: string | null;
  logoPalette?: LogoPalette | null;
  onUploadLogoClick?: () => void;
  onBrandNameChange?: (name: string) => void;
  onPhoneThemeChange?: (theme: 'dark' | 'light') => void;
  onOpenFullPreview?: (mode: 'full' | 'campaign', appTab?: 'menu' | 'offers') => void;
  onPageModeChange?: (mode: 'full' | 'campaign') => void;
}

type PhoneTab = 'menu' | 'cart' | 'message';

const SPECIALTY_EMBLEMS: Record<HeroDemoCategoryKey, typeof UtensilsCrossed> = {
  waqid: Flame,
  burger: Beef,
  crepe: Sandwich,
  pizza: Pizza,
  crispy: Drumstick,
  seafood: Fish,
  cafe: Coffee,
  gelato: IceCreamCone,
};

interface PhoneMenuTabDef {
  id: string;
  label: string;
  heroKey: HeroDemoCategoryKey;
  kind: 'single-main' | 'single-sides' | 'specialty' | 'cafe-corner';
}

const preloadedImageUrls = new Set<string>();

function preloadImageUrl(url: string): void {
  if (typeof window === 'undefined' || !url || preloadedImageUrls.has(url)) return;
  preloadedImageUrls.add(url);
  const img = new window.Image();
  img.decoding = 'async';
  img.src = url;
  if (typeof img.decode === 'function') {
    img.decode().catch(() => {
      // Ignore abort/unsupported decode rejections silently
    });
  }
}

export function SmhLivePhonePreview({
  lang,
  venueMode,
  selectedCategories,
  brandName,
  logoUrl,
  logoPalette,
  onUploadLogoClick,
  onBrandNameChange,
  onPhoneThemeChange,
  onOpenFullPreview,
  onPageModeChange,
}: SmhLivePhonePreviewProps) {
  const safeCategories =
    selectedCategories.length > 0
      ? selectedCategories
      : ([DEFAULT_HERO_SPECIALTY] as HeroDemoCategoryKey[]);
  const isMulti = safeCategories.length > 1;
  const primaryKey = safeCategories[0];

  const [phoneTheme, setPhoneTheme] = useState<'dark' | 'light'>('dark');
  const [editingBrand, setEditingBrand] = useState(false);
  const [brandDraft, setBrandDraft] = useState(brandName);
  const [localBrandFallback, setLocalBrandFallback] = useState('');
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [activeMenuTabId, setActiveMenuTabId] = useState<string>('main');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<PhoneTab>('menu');
  const [cart, setCart] = useState<DemoCartEntry[]>([]);
  const [copied, setCopied] = useState(false);

  // Live real clock synced with visitor's device
  const [liveClock, setLiveClock] = useState<string>(() => formatLiveClock());
  // Brief golden pulse on the brand badge whenever user updates name or logo
  const [identityPulse, setIdentityPulse] = useState(false);
  // Subtle Dynamic Island confirmation pill & cart tactile pulse
  const [islandToast, setIslandToast] = useState<string | null>(null);
  const [cartPulse, setCartPulse] = useState(false);

  const islandTimerRef = useRef<number | null>(null);
  const cartPulseTimerRef = useRef<number | null>(null);
  const didMountRef = useRef(false);
  const prevCategoriesRef = useRef<HeroDemoCategoryKey[]>(safeCategories);
  const prevLogoRef = useRef<string | null | undefined>(logoUrl);
  const prevBrandRef = useRef<string>(brandName);

  const showIslandToast = (message: string) => {
    setIslandToast(message);
    if (islandTimerRef.current !== null) {
      window.clearTimeout(islandTimerRef.current);
    }
    islandTimerRef.current = window.setTimeout(() => {
      setIslandToast(null);
      islandTimerRef.current = null;
    }, 2000);
  };

  const triggerCartPulse = () => {
    setCartPulse(false);
    if (cartPulseTimerRef.current !== null) {
      window.clearTimeout(cartPulseTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setCartPulse(true);
      cartPulseTimerRef.current = window.setTimeout(() => {
        setCartPulse(false);
        cartPulseTimerRef.current = null;
      }, 360);
    });
  };

  useEffect(() => {
    return () => {
      if (islandTimerRef.current !== null) window.clearTimeout(islandTimerRef.current);
      if (cartPulseTimerRef.current !== null) window.clearTimeout(cartPulseTimerRef.current);
    };
  }, []);

  // Optional quick customer checkout details
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<DemoOrderType>('delivery');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(DEMO_BRANCHES[0].id);
  const [isStoreOpen, setIsStoreOpen] = useState<boolean>(true);
  const [phonePageMode, setPhonePageMode] = useState<'full' | 'campaign'>('full');
  const setSyncedPhonePageMode = (next: 'full' | 'campaign') => {
    setPhonePageMode(next);
    onPageModeChange?.(next);
  };
  const [activeCampaignKey, setActiveCampaignKey] = useState<HeroDemoCategoryKey>(primaryKey);
  const [addressOrNote, setAddressOrNote] = useState('');
  const [messageTick, setMessageTick] = useState(0);
  const [capturedUtm] = useState<string>(() => {
    try {
      return formatUtmLabel(captureAndGetUtm('smh_demo'));
    } catch {
      return '';
    }
  });

  useEffect(() => {
    setLiveClock(formatLiveClock());
    const id = window.setInterval(() => {
      setLiveClock(formatLiveClock());
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!brandName.trim() && !logoUrl) return;
    setIdentityPulse(true);
    const id = window.setTimeout(() => setIdentityPulse(false), 900);
    if (didMountRef.current) {
      if (logoUrl && logoUrl !== prevLogoRef.current) {
        showIslandToast(lang === 'ar' ? '✓ تم تحديث اللوجو' : '✓ Logo updated');
      } else if (brandName.trim() && brandName.trim() !== prevBrandRef.current.trim()) {
        showIslandToast(lang === 'ar' ? '✓ تم تحديث الاسم' : '✓ Brand updated');
      }
    }
    prevLogoRef.current = logoUrl;
    prevBrandRef.current = brandName;
    return () => window.clearTimeout(id);
  }, [brandName, logoUrl]);

  // Preload all 8 specialty heroes immediately on idle, then item thumbnails so iPhone switches feel instant
  useEffect(() => {
    DEMO_CATEGORIES.forEach((cat) => preloadImageUrl(cat.heroImage));
    const timer = window.setTimeout(() => {
      DEMO_MENU_ITEMS.forEach((item) => preloadImageUrl(item.image));
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  // Build dynamic tabs:
  // - Single specialty -> clean main + sides (+ cafe corner when "both")
  // - Multiple specialties -> one tab per selected specialty (+ cafe corner when "both")
  const menuTabs: PhoneMenuTabDef[] = useMemo(() => {
    if (!isMulti) {
      const singleMeta = getDemoCategoryMeta(primaryKey);
      const list: PhoneMenuTabDef[] = [
        {
          id: 'main',
          label: singleMeta.subTabs.main[lang],
          heroKey: primaryKey,
          kind: 'single-main',
        },
        {
          id: 'sides',
          label: singleMeta.subTabs.sides[lang],
          heroKey: primaryKey,
          kind: 'single-sides',
        },
      ];
      if (venueMode === 'both') {
        list.push({
          id: 'cafe-corner',
          label: lang === 'ar' ? 'ركن الكافيه' : 'Cafe Corner',
          heroKey: 'cafe',
          kind: 'cafe-corner',
        });
      }
      return list;
    }

    const list: PhoneMenuTabDef[] = safeCategories.map((catKey) => ({
      id: `cat-${catKey}`,
      label: getDemoCategoryMeta(catKey).label[lang],
      heroKey: catKey,
      kind: 'specialty',
    }));

    if (venueMode === 'both' && !safeCategories.includes('cafe')) {
      list.push({
        id: 'cafe-corner',
        label: lang === 'ar' ? 'ركن الكافيه' : 'Cafe Corner',
        heroKey: 'cafe',
        kind: 'cafe-corner',
      });
    }
    return list;
  }, [isMulti, primaryKey, safeCategories.join('|'), venueMode, lang]);

  // Keep active menu tab valid whenever selection or mode changes
  useEffect(() => {
    if (!menuTabs.some((t) => t.id === activeMenuTabId)) {
      setActiveMenuTabId(menuTabs[0].id);
    }
  }, [menuTabs, activeMenuTabId]);

  // Seed cart cleanly when selection/mode changes (preserving user brand, logo & notes)
  const selectionKey = `${venueMode}:${safeCategories.join(',')}`;
  useEffect(() => {
    setSearchQuery('');
    const starter: DemoCartEntry[] = [];
    const primaryFirst = getDemoItemsForCategory(primaryKey)[0];
    if (primaryFirst) starter.push({ item: primaryFirst, quantity: 1 });
    if (venueMode === 'both' && !safeCategories.includes('cafe')) {
      const cafeFirst = getDemoItemsForCategory('cafe')[0];
      if (cafeFirst) starter.push({ item: cafeFirst, quantity: 1 });
    } else if (safeCategories.length > 1) {
      const secondFirst = getDemoItemsForCategory(safeCategories[1])[0];
      if (secondFirst) starter.push({ item: secondFirst, quantity: 1 });
    }
    setCart(starter);

    if (didMountRef.current) {
      const prevCats = prevCategoriesRef.current;
      const newlyAdded = safeCategories.find((k) => !prevCats.includes(k));
      const focusKey = newlyAdded || primaryKey;

      // Auto-return to menu and focus the newly picked specialty so photos & dishes swap instantly
      setActiveTab('menu');
      if (isMulti) {
        setActiveMenuTabId(`cat-${focusKey}`);
      } else {
        setActiveMenuTabId('main');
      }

      const focusLabel = getDemoCategoryMeta(focusKey).label[lang];
      showIslandToast(`✓ ${focusLabel}`);
    } else {
      didMountRef.current = true;
    }
    prevCategoriesRef.current = safeCategories;
  }, [selectionKey]);

  const activeMenuTab = menuTabs.find((t) => t.id === activeMenuTabId) || menuTabs[0];
  const heroKey = activeMenuTab.heroKey;
  const meta = getDemoCategoryMeta(heroKey);
  const EmblemIcon = SPECIALTY_EMBLEMS[primaryKey];
  const venueLabel = getVenueModeLabel(venueMode, lang);

  const isSearching = searchQuery.trim().length > 0;
  const searchPool = useMemo(
    () => getSearchableItemsForSelection(safeCategories, venueMode),
    [selectionKey]
  );

  const visibleItems: DemoMenuItem[] = useMemo(() => {
    if (isSearching) {
      return filterDemoMenuItems(searchPool, searchQuery);
    }
    if (activeMenuTab.kind === 'cafe-corner') {
      return getDemoItemsForCategory('cafe').slice(0, 4);
    }
    if (activeMenuTab.kind === 'specialty') {
      return getDemoItemsForCategory(activeMenuTab.heroKey);
    }
    if (activeMenuTab.kind === 'single-sides') {
      return getDemoItemsForSubTab(primaryKey, 'sides', venueMode);
    }
    return getDemoItemsForSubTab(primaryKey, 'main', venueMode);
  }, [isSearching, searchPool, searchQuery, activeMenuTab, primaryKey, venueMode]);

  const defaultBrandForVenue = useMemo(() => {
    if (isMulti) {
      return lang === 'ar' ? 'اسم مطعمك' : 'Your Restaurant';
    }
    return getDemoCategoryMeta(primaryKey).defaultBrand[lang];
  }, [isMulti, primaryKey, lang]);

  const effectiveBrandInput = onBrandNameChange ? brandName : localBrandFallback || brandName;
  const displayBrand = effectiveBrandInput.trim() || defaultBrandForVenue;
  const cartCount = getDemoCartCount(cart);
  const cartTotal = getDemoCartTotal(cart);
  const freeDelivery = getDemoFreeDeliveryProgress(cartTotal, DEMO_FREE_DELIVERY_THRESHOLD);

  const specialtyLabels = safeCategories.map((k) => getDemoCategoryMeta(k).label[lang]);

  const safeCampaignKey = safeCategories.includes(activeCampaignKey)
    ? activeCampaignKey
    : primaryKey;

  useEffect(() => {
    if (!safeCategories.includes(activeCampaignKey)) {
      setActiveCampaignKey(primaryKey);
    }
    setActiveOfferIdx(0);
  }, [selectionKey, primaryKey, activeCampaignKey]);

  const handleTogglePhoneTheme = () => {
    const next = phoneTheme === 'dark' ? 'light' : 'dark';
    setPhoneTheme(next);
    onPhoneThemeChange?.(next);
    showIslandToast(
      next === 'light'
        ? lang === 'ar'
          ? '☀️ وضع فاتح'
          : '☀️ Light mode'
        : lang === 'ar'
        ? '🌙 وضع داكن'
        : '🌙 Dark mode'
    );
  };

  const commitInlineBrand = () => {
    const clean = brandDraft.trim().slice(0, 48);
    setEditingBrand(false);
    if (onBrandNameChange) {
      onBrandNameChange(clean);
    } else {
      setLocalBrandFallback(clean);
    }
    if (clean) {
      showIslandToast(lang === 'ar' ? `✓ ${clean}` : `✓ ${clean}`);
    }
  };

  const activeBranch =
    DEMO_BRANCHES.find((b) => b.id === selectedBranchId) || DEMO_BRANCHES[0];

  const deliveryRange = useMemo(() => getDemoDeliveryFeeRange(), []);

  const campaignOffersList = useMemo(
    () => buildCampaignDemoOffersList(getDemoItemsForCategory(safeCampaignKey), safeCampaignKey, lang),
    [safeCampaignKey, lang]
  );
  const safeOfferIdx = activeOfferIdx < campaignOffersList.length ? activeOfferIdx : 0;
  const campaignOffer = campaignOffersList[safeOfferIdx] || null;

  const otherSectionOffers = useMemo(() => {
    if (!isMulti) return [];
    return safeCategories
      .filter((k) => k !== safeCampaignKey)
      .map((k) => {
        const items = getDemoItemsForCategory(k);
        const minPrice = items.length > 0 ? Math.min(...items.map((it) => it.price)) : 0;
        return {
          key: k,
          meta: getDemoCategoryMeta(k),
          minPrice,
          offer: buildCampaignDemoOffer(items, k, lang),
        };
      })
      .filter((entry) => entry.offer !== null);
  }, [isMulti, selectionKey, safeCampaignKey, lang]);

  const countdown = useMemo(
    () => getHonestEndOfDayCountdown(new Date(), lang),
    [liveClock, lang]
  );

  const activeSourceCode =
    phonePageMode === 'campaign' && campaignOffer
      ? capturedUtm || campaignOffer.sourceCode
      : capturedUtm || undefined;

  const waPreviewText = buildDemoWhatsAppOrderPreview({
    brandName: displayBrand,
    cart,
    lang,
    customerName,
    orderType,
    branchName: activeBranch.label[lang],
    addressOrNote,
    freeDeliveryThreshold: DEMO_FREE_DELIVERY_THRESHOLD,
    sourceCode: activeSourceCode,
    isPreOrder: !isStoreOpen,
  });

  // Mark the last main item when there are >= 3 items so owners see realistic sold-out UX
  const soldOutItemId = useMemo(() => {
    if (isSearching || activeMenuTab.kind === 'single-sides') return null;
    const mains = visibleItems.filter((i) => i.subTab === 'main');
    if (mains.length < 3) return null;
    return mains[mains.length - 1].id;
  }, [isSearching, activeMenuTab.kind, visibleItems]);

  const agencyCloseUrl = buildSmhWhatsAppUrl(
    buildAgencyInquiryFromDemo({
      brandName: displayBrand,
      venueMode,
      specialtyLabel: specialtyLabels[0],
      specialtyLabels,
      lang,
    })
  );

  const formattedTime = useMemo(() => formatLiveClock(), [messageTick, liveClock]);
  const isLight = phoneTheme === 'light';

  const handleAdd = (item: DemoMenuItem) => {
    setCart((prev) => addItemToDemoCart(prev, item));
    triggerCartPulse();
    showIslandToast(lang === 'ar' ? `✓ +1 ${item.name.ar}` : `✓ +1 ${item.name.en}`);
  };

  const handleQty = (itemId: string, delta: number) => {
    setCart((prev) => updateDemoCartQuantity(prev, itemId, delta));
    triggerCartPulse();
  };

  const handleRemove = (itemId: string) => {
    setCart((prev) => removeDemoCartItem(prev, itemId));
    triggerCartPulse();
  };

  const handleClear = () => {
    setCart(clearDemoCart());
    triggerCartPulse();
  };

  // Smart 1-tap add-on suggestions matched strictly to what's in the cart (dips, drinks, fries, sides)
  const upsellSuggestions: DemoMenuItem[] = useMemo(() => {
    const cartItemIds = cart.map((e) => e.item.id);
    return getSmartUpsellsForCart(cartItemIds, safeCategories, 3);
  }, [cart, safeCategories.join('|')]);

  const openMessageTab = () => {
    setMessageTick((t) => t + 1);
    setActiveTab('message');
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(waPreviewText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shellBg = isLight ? 'bg-[#FBF8F1] text-[#17202B]' : 'bg-[#041126] text-white';
  const cardBg = isLight
    ? 'bg-white border-[#E4DAC7] text-[#17202B]'
    : 'bg-[#081C40]/88 border-[#D3D3D3]/14 text-white';
  const mutedText = isLight ? 'text-[#5A6573]' : 'text-[#D3D3D3]/80';
  const dividerLine = isLight ? 'border-[#E5DCCB]' : 'border-[#D3D3D3]/14';
  const accentColor = logoPalette?.accent || (isLight ? meta.accentLight : meta.accentDark);
  const accentTextColor = pickReadableAccentForSurface(
    accentColor,
    isLight ? '#fbf8f1' : '#081c40',
    4.5
  );
  const accentBadgeBg = isLight ? `${accentTextColor}16` : `${accentColor}24`;
  const accentInkColor = logoPalette?.accent ? pickReadableInk(logoPalette.accent) : '#020D1E';
  const logoFrame = getLogoContainerStyle(logoPalette?.logoSurface);

  const getQtyInCart = (id: string) => cart.find((e) => e.item.id === id)?.quantity || 0;
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  const renderLogoBadge = (sizeClass: string, iconSizeClass: string) => {
    if (!logoUrl) {
      return (
        <span
          className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-[#0F2C5C] via-[#081C40] to-[#020D1E] text-[#FCD978] ${sizeClass}`}
        >
          <EmblemIcon className={iconSizeClass} aria-hidden="true" />
        </span>
      );
    }
    const surface = logoPalette?.logoSurface || 'dark';
    const isMatchedDark = surface === 'dark' && !isLight;
    const isMatchedLight = surface === 'light' && isLight;
    const isTransparent = surface === 'transparent';
    const useBlend = isMatchedDark || isMatchedLight || isTransparent;
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden ${
          useBlend ? 'p-0' : logoFrame.paddingClass
        } ${sizeClass}`}
        style={{ backgroundColor: useBlend ? 'transparent' : logoFrame.backgroundColor }}
      >
        <img
          src={logoUrl}
          alt={displayBrand}
          className={`h-full w-full object-contain ${
            isMatchedDark ? 'mix-blend-lighten' : isMatchedLight ? 'mix-blend-multiply' : ''
          }`}
        />
      </span>
    );
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[354px] select-none sm:max-w-[358px] md:max-w-[346px] lg:max-w-[338px] xl:max-w-[366px]"
      data-testid="live-phone-preview"
      data-phone-theme={phoneTheme}
    >
      {/* Realistic iPhone titanium side hardware buttons */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-[3px] top-24 h-7 w-[3px] rounded-s bg-gradient-to-b from-[#6B7485] via-[#3B4252] to-[#1E232E]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-[3px] top-36 h-12 w-[3px] rounded-s bg-gradient-to-b from-[#6B7485] via-[#3B4252] to-[#1E232E]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-[3px] top-52 h-12 w-[3px] rounded-s bg-gradient-to-b from-[#6B7485] via-[#3B4252] to-[#1E232E]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-[3px] top-40 h-16 w-[3px] rounded-e bg-gradient-to-b from-[#6B7485] via-[#3B4252] to-[#1E232E]"
      />

      {/* Brushed-titanium iPhone outer bezel */}
      <div className="rounded-[3.1rem] border-[2px] border-[#8A94A6]/55 bg-gradient-to-b from-[#2B3240] via-[#121722] to-[#1E2430] p-[9px] shadow-[0_38px_90px_-18px_rgba(2,13,30,0.9),0_0_0_1px_rgba(255,255,255,0.12)_inset]">
        <div className="overflow-hidden rounded-[2.55rem] bg-black p-[4px]">
          <div
            className={`relative flex h-[584px] flex-col overflow-hidden rounded-[2.3rem] transition-colors duration-150 sm:h-[600px] lg:h-[584px] xl:h-[628px] ${shellBg}`}
          >
            {/* Authentic iOS Status Bar with LIVE device clock + Dynamic Island */}
            <div
              dir="ltr"
              className={`relative z-20 flex shrink-0 items-center justify-between px-5 pb-1.5 pt-2.5 ${
                activeTab === 'message'
                  ? 'bg-[#075E54] text-white'
                  : activeTab === 'menu'
                  ? 'bg-[#020D1E] text-white'
                  : isLight
                  ? 'bg-[#FBF8F1] text-[#17202B]'
                  : 'bg-[#041126] text-white'
              }`}
            >
              <span
                className="w-12 text-[11px] font-bold tracking-tight tabular-nums"
                data-testid="phone-live-clock"
              >
                {liveClock}
              </span>

              <div
                aria-live="polite"
                data-testid="phone-island-toast"
                className={`flex h-[22px] items-center rounded-full bg-black text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-all duration-300 ${
                  islandToast
                    ? 'max-w-[196px] justify-center gap-1.5 px-2.5 ring-1 ring-[#DBA434]/55'
                    : 'w-[86px] justify-end px-2'
                }`}
              >
                {islandToast ? (
                  <>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                    <span
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      className="truncate text-[9.5px] font-bold leading-none text-[#FCD978]"
                    >
                      {islandToast}
                    </span>
                  </>
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#162033] ring-1 ring-[#2C3E5C]"
                  />
                )}
              </div>

              <div className="flex w-12 items-center justify-end gap-1">
                <SignalHigh className="h-3 w-3" aria-hidden="true" />
                <Wifi className="h-3 w-3" aria-hidden="true" />
                <BatteryFull className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>

            {/* ===== VIEW: MENU ===== */}
            {activeTab === 'menu' && (
              <>
                {/* Vivid Specialty Hero Banner inside iPhone */}
                <div className="relative h-[118px] shrink-0 overflow-hidden bg-[#020D1E] sm:h-[130px]">
                  <img
                    key={meta.heroImage}
                    src={meta.heroImage}
                    alt={meta.label[lang]}
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    className="smh-fade-in h-full w-full object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/48 to-[#020D1E]/22" />

                  <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#020D1E]/80 px-2.5 py-0.5 text-[9.5px] font-bold text-[#FCD978] backdrop-blur-sm">
                      {lang === 'ar' ? `منيو تجريبي · ${venueLabel}` : `Demo · ${venueLabel}`}
                    </span>
                    <button
                      type="button"
                      onClick={handleTogglePhoneTheme}
                      data-testid="phone-theme-toggle"
                      aria-label={
                        lang === 'ar'
                          ? isLight
                            ? 'تبديل شاشة الموبايل إلى الوضع الداكن'
                            : 'تبديل شاشة الموبايل إلى الوضع الفاتح'
                          : isLight
                          ? 'Switch phone menu to dark mode'
                          : 'Switch phone menu to light mode'
                      }
                      aria-pressed={isLight}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-extrabold shadow-md backdrop-blur-sm transition-colors ${
                        isLight
                          ? 'border-[#020D1E]/30 bg-white/95 text-[#020D1E] hover:bg-white'
                          : 'border-[#FCD978]/60 bg-[#020D1E]/88 text-[#FCD978] hover:bg-[#DBA434] hover:text-[#020D1E]'
                      }`}
                    >
                      {isLight ? (
                        <>
                          <Moon className="h-3 w-3" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'داكن' : 'Dark'}</span>
                        </>
                      ) : (
                        <>
                          <Sun className="h-3 w-3" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'جرّب فاتح' : 'Try Light'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Brand Logo + Persistent Unmistakable "+ غيّر اللوجو" Trigger */}
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-end gap-2.5">
                      <button
                        type="button"
                        onClick={onUploadLogoClick}
                        title={
                          lang === 'ar'
                            ? 'اضغط لتغيير لوجو مطعمك'
                            : 'Click to change your restaurant logo'
                        }
                        data-testid="phone-logo-badge"
                        className={`flex h-12 min-w-[3rem] max-w-[4rem] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 shadow-lg transition-all active:scale-95 ${
                          identityPulse ? 'scale-105 ring-4 ring-white/30' : ''
                        }`}
                        style={{
                          backgroundColor: logoUrl ? logoFrame.backgroundColor : '#020D1E',
                          borderColor: logoPalette?.accent || (identityPulse ? '#FCD978' : 'rgba(219,164,52,0.85)'),
                        }}
                      >
                        {renderLogoBadge('h-full w-full', 'h-5 w-5')}
                      </button>

                      <div className="min-w-0 flex-1 pb-0.5 text-white">
                        {editingBrand ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              autoFocus
                              maxLength={48}
                              value={brandDraft}
                              onChange={(e) => {
                                setBrandDraft(e.target.value);
                                if (onBrandNameChange) {
                                  onBrandNameChange(e.target.value);
                                } else {
                                  setLocalBrandFallback(e.target.value);
                                }
                              }}
                              onBlur={commitInlineBrand}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitInlineBrand();
                                } else if (e.key === 'Escape') {
                                  setBrandDraft(effectiveBrandInput);
                                  setEditingBrand(false);
                                }
                              }}
                              data-testid="phone-inline-brand-input"
                              aria-label={lang === 'ar' ? 'عدّل اسم مطعمك داخل الآيفون' : 'Edit brand name'}
                              className="h-7 w-full min-w-0 rounded-md border border-[#FCD978] bg-[#020D1E]/95 px-2 text-[12px] font-extrabold text-white placeholder-white/50 focus:outline-none"
                              placeholder={defaultBrandForVenue}
                            />
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                commitInlineBrand();
                              }}
                              aria-label={lang === 'ar' ? 'حفظ' : 'Save'}
                              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md bg-emerald-500 text-[#020D1E]"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setBrandDraft(effectiveBrandInput);
                              setEditingBrand(true);
                            }}
                            title={lang === 'ar' ? 'اضغط لتعديل اسم مطعمك فوراً' : 'Tap to edit your brand name'}
                            data-testid="phone-brand-heading"
                            className="group flex max-w-full cursor-pointer items-center gap-1 text-start"
                          >
                            <h3
                              className={`truncate text-[14.5px] font-extrabold leading-tight transition-colors duration-300 [text-shadow:0_2px_8px_rgba(2,13,30,0.9)] group-hover:text-[#FCD978] ${
                                identityPulse ? 'text-[#FCD978]' : 'text-white'
                              }`}
                            >
                              {displayBrand}
                            </h3>
                            <Pencil
                              className="h-3 w-3 shrink-0 text-[#FCD978]/85 transition-transform group-hover:scale-110"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                        <p className="mt-0.5 truncate text-[10px] text-[#E6EBF0]/90">
                          {isMulti ? specialtyLabels.join(' · ') : meta.tagline[lang]}
                        </p>
                      </div>
                    </div>

                    {/* Clear, permanent button inside the iPhone hero to change/upload the logo */}
                    <button
                      type="button"
                      onClick={onUploadLogoClick}
                      data-testid="phone-change-logo-btn"
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#FCD978]/70 bg-[#020D1E]/85 px-2 text-[9.5px] font-extrabold text-[#FCD978] shadow-md backdrop-blur-sm transition-colors hover:bg-[#DBA434] hover:text-[#020D1E]"
                    >
                      <ImagePlus className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">
                        {logoUrl
                          ? lang === 'ar'
                            ? 'تغيير'
                            : 'Change'
                          : lang === 'ar'
                          ? 'غيّر اللوجو'
                          : 'Your Logo'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Compact Branch + Delivery/Pickup + Honest Open/Closed Bar */}
                <div className={`shrink-0 border-b px-3 py-1.5 ${dividerLine}`}>
                  <div className="flex items-center justify-between gap-1.5">
                    <div
                      className={`inline-flex shrink-0 items-center rounded-lg p-0.5 ${
                        isLight ? 'bg-[#EDE6D8]' : 'bg-[#020D1E]'
                      }`}
                      role="group"
                      aria-label={lang === 'ar' ? 'طريقة الاستلام' : 'Order method'}
                    >
                      <button
                        type="button"
                        onClick={() => setOrderType('delivery')}
                        aria-pressed={orderType === 'delivery'}
                        data-testid="phone-top-delivery"
                        className={`cursor-pointer rounded-md px-2 py-0.5 text-[9.5px] font-extrabold transition-colors ${
                          orderType === 'delivery'
                            ? isLight
                              ? 'bg-[#020D1E] text-[#FCD978]'
                              : 'bg-[#DBA434] text-[#020D1E]'
                            : mutedText
                        }`}
                      >
                        {lang === 'ar' ? 'توصيل' : 'Delivery'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('pickup')}
                        aria-pressed={orderType === 'pickup'}
                        data-testid="phone-top-pickup"
                        className={`cursor-pointer rounded-md px-2 py-0.5 text-[9.5px] font-extrabold transition-colors ${
                          orderType === 'pickup'
                            ? isLight
                              ? 'bg-[#020D1E] text-[#FCD978]'
                              : 'bg-[#DBA434] text-[#020D1E]'
                            : mutedText
                        }`}
                      >
                        {lang === 'ar' ? 'استلام' : 'Pickup'}
                      </button>
                    </div>

                    <label className="relative inline-flex min-w-0 items-center gap-1 rounded-lg border border-current/15 px-1.5 py-0.5 text-[9.5px] font-bold">
                      <MapPin
                        className="h-2.5 w-2.5 shrink-0"
                        style={{ color: accentTextColor }}
                        aria-hidden="true"
                      />
                      <select
                        value={selectedBranchId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedBranchId(nextId);
                          const b = DEMO_BRANCHES.find((x) => x.id === nextId);
                          if (b) {
                            showIslandToast(
                              lang === 'ar'
                                ? `✓ فرع ${b.label.ar} · ${orderType === 'pickup' ? `${b.pickupMin}د` : `${b.etaMin}د`}`
                                : `✓ ${b.label.en} · ${orderType === 'pickup' ? `${b.pickupMin}m` : `${b.etaMin}m`}`
                            );
                          }
                        }}
                        aria-label={lang === 'ar' ? 'اختر الفرع' : 'Select branch'}
                        data-testid="phone-branch-select"
                        className={`cursor-pointer bg-transparent text-[9.5px] font-bold focus:outline-none ${
                          isLight ? 'text-[#17202B]' : 'text-white'
                        }`}
                      >
                        {DEMO_BRANCHES.map((branch) => (
                          <option
                            key={branch.id}
                            value={branch.id}
                            className={isLight ? 'bg-white text-[#17202B]' : 'bg-[#081C40] text-white'}
                          >
                            {branch.label[lang]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setIsStoreOpen((prev) => {
                          const next = !prev;
                          showIslandToast(
                            next
                              ? lang === 'ar'
                                ? '✓ الفرع مفتوح'
                                : '✓ Branch open'
                              : lang === 'ar'
                              ? 'معاينة: مغلق'
                              : 'Demo: Closed'
                          );
                          return next;
                        });
                      }}
                      data-testid="phone-open-status-toggle"
                      title={
                        lang === 'ar'
                          ? 'اضغط لتجربة شكل الصفحة وقت ما يكون المطعم مقفول'
                          : 'Tap to preview closed hours state'
                      }
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-1.5 py-0.5 text-[8.5px] font-extrabold transition-colors ${
                        isStoreOpen
                          ? isLight
                            ? 'border-emerald-700/30 bg-emerald-600/10 text-emerald-800'
                            : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                          : isLight
                          ? 'border-rose-700/30 bg-rose-600/10 text-rose-800'
                          : 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isStoreOpen ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      <span>
                        {isStoreOpen
                          ? lang === 'ar'
                            ? orderType === 'pickup'
                              ? `مفتوح · جاهز ${activeBranch.pickupMin}د`
                              : `مفتوح · ${activeBranch.etaMin}د`
                            : orderType === 'pickup'
                            ? `Open · ${activeBranch.pickupMin}m ready`
                            : `Open · ${activeBranch.etaMin}m`
                          : lang === 'ar'
                          ? 'مغلق (ديمو)'
                          : 'Closed'}
                      </span>
                    </button>
                  </div>

                  {/* Honest Closed-Hours Notice Banner */}
                  {!isStoreOpen && (
                    <div
                      data-testid="phone-closed-banner"
                      className={`mt-1.5 flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[9.5px] font-bold leading-snug ${
                        isLight
                          ? 'border-amber-700/30 bg-amber-100/80 text-amber-950'
                          : 'border-amber-400/35 bg-amber-500/14 text-amber-200'
                      }`}
                    >
                      <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'ar'
                          ? 'مقفل دلوقتي (معاينة) — تقدر تجهّز طلب مسبق ليصل أول ما نفتح.'
                          : 'Closed right now (demo) — orders are flagged as pre-orders.'}
                      </span>
                    </div>
                  )}

                  {/* Compact Honest Delivery Fee Range & Free Delivery Threshold (Calm Hairline Strip) */}
                  <div
                    data-testid="phone-delivery-fee-line"
                    className={`mt-1.5 flex items-center justify-between gap-1 border-t border-dashed pt-1 text-[8.75px] font-bold ${
                      isLight
                        ? 'border-[#DFD5C3] text-[#475569]'
                        : 'border-white/12 text-[#CBD5E1]'
                    }`}
                  >
                    <span className="truncate tabular-nums">
                      {orderType === 'pickup'
                        ? lang === 'ar'
                          ? `استلام مجاني · ${activeBranch.pickupMin} د`
                          : `Free pickup · ${activeBranch.pickupMin}m`
                        : lang === 'ar'
                        ? `توصيل ${deliveryRange.min}–${deliveryRange.max} ج (${activeBranch.label.ar}: ${activeBranch.deliveryFee} ج)`
                        : `Delivery ${deliveryRange.min}–${deliveryRange.max} EGP`}
                    </span>
                    <span
                      className={`shrink-0 tabular-nums ${
                        isLight ? 'text-emerald-800' : 'text-emerald-300'
                      }`}
                    >
                      {lang === 'ar'
                        ? `مجاني فوق ${DEMO_FREE_DELIVERY_THRESHOLD} ج`
                        : `Free ${DEMO_FREE_DELIVERY_THRESHOLD}+`}
                    </span>
                  </div>

                  {/* Full Site vs Single-Offer Campaign Page Mode Switcher */}
                  <div
                    className={`mt-1.5 grid grid-cols-2 gap-1 rounded-lg p-0.5 ${
                      isLight ? 'bg-[#EDE6D8]/90' : 'bg-[#020D1E]'
                    }`}
                    role="tablist"
                    aria-label={lang === 'ar' ? 'نوع الصفحة' : 'Page layout mode'}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={phonePageMode === 'full'}
                      onClick={() => setSyncedPhonePageMode('full')}
                      data-testid="phone-mode-full"
                      className={`inline-flex min-h-[24px] cursor-pointer items-center justify-center gap-1 rounded-md text-[9.5px] font-extrabold transition-colors ${
                        phonePageMode === 'full'
                          ? isLight
                            ? 'bg-white text-[#020D1E] shadow-sm'
                            : 'bg-[#0B234A] text-white'
                          : mutedText
                      }`}
                    >
                      <UtensilsCrossed className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'المنيو الكامل' : 'Full Menu'}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={phonePageMode === 'campaign'}
                      onClick={() => setSyncedPhonePageMode('campaign')}
                      data-testid="phone-mode-campaign"
                      className={`inline-flex min-h-[24px] cursor-pointer items-center justify-center gap-1 rounded-md text-[9.5px] font-extrabold transition-colors ${
                        phonePageMode === 'campaign'
                          ? 'bg-[#DBA434] text-[#020D1E] shadow-sm'
                          : mutedText
                      }`}
                    >
                      <Megaphone className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'صفحة العروض' : 'Offers Page'}</span>
                    </button>
                  </div>
                </div>

                {/* Primary Step Switcher + Integrated Cross-Tab Search (Full Menu Mode Only) */}
                {phonePageMode === 'full' && (
                <div className={`shrink-0 border-b px-3 py-1.5 ${dividerLine}`}>
                  <div
                    role="tablist"
                    aria-label={lang === 'ar' ? 'أقسام تجربة الموبايل' : 'Phone demo views'}
                    className={`grid grid-cols-3 gap-1 rounded-xl p-1 ${
                      isLight ? 'bg-[#EDE6D8]' : 'bg-[#020D1E]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'menu'}
                      onClick={() => setActiveTab('menu')}
                      className="min-h-[29px] cursor-pointer rounded-lg text-[10.5px] font-bold transition-colors"
                      style={{
                        backgroundColor: logoPalette?.accent
                          ? logoPalette.accent
                          : isLight
                          ? '#020D1E'
                          : '#DBA434',
                        color: logoPalette?.accent
                          ? accentInkColor
                          : isLight
                          ? '#FCD978'
                          : '#020D1E',
                      }}
                    >
                      {lang === 'ar' ? '١. المنيو' : '1. Menu'}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={() => setActiveTab('cart')}
                      className={`min-h-[29px] cursor-pointer rounded-lg text-[10.5px] font-bold tabular-nums transition-colors ${
                        cartPulse ? 'smh-pop' : mutedText
                      }`}
                      style={cartPulse ? { color: accentTextColor } : undefined}
                    >
                      {lang === 'ar' ? `٢. السلة (${cartCount})` : `2. Cart (${cartCount})`}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={openMessageTab}
                      className={`min-h-[29px] cursor-pointer rounded-lg text-[10.5px] font-bold transition-colors ${mutedText}`}
                    >
                      {lang === 'ar' ? '٣. واتساب' : '3. WhatsApp'}
                    </button>
                  </div>

                  {/* Working Cross-Tab Search Input */}
                  <div className="relative mt-2">
                    <Search
                      className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 start-2.5 ${mutedText}`}
                      aria-hidden="true"
                    />
                    <label htmlFor="smh-phone-search" className="sr-only">
                      {lang === 'ar' ? 'ابحث في المنيو' : 'Search menu'}
                    </label>
                    <input
                      id="smh-phone-search"
                      type="text"
                      inputMode="search"
                      enterKeyHint="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="phone-menu-search"
                      placeholder={
                        isMulti || venueMode === 'both'
                          ? lang === 'ar'
                            ? 'دوّر في كل أقسام المنيو...'
                            : 'Search all selected sections...'
                          : lang === 'ar'
                          ? 'دوّر على صنف في المنيو...'
                          : 'Search menu items...'
                      }
                      className={`h-8 w-full rounded-lg border ps-8 pe-7 text-[11px] font-semibold transition-colors focus:border-[#DBA434] focus:outline-none ${
                        isLight
                          ? 'border-[#D7CCB8] bg-white text-[#17202B] placeholder-[#8C95A2]'
                          : 'border-white/15 bg-[#020D1E]/90 text-white placeholder-[#D3D3D3]/50'
                      }`}
                    />
                    {isSearching && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                        data-testid="phone-search-clear"
                        className={`absolute top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 end-2 hover:bg-white/10 ${mutedText}`}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Dynamic Section Tabs (single-mode or multi-specialty tabs) */}
                  {isSearching ? (
                    <p
                      className="mt-1.5 text-[10px] font-bold"
                      style={{ color: accentTextColor }}
                      data-testid="phone-search-count"
                    >
                      {lang === 'ar'
                        ? `نتائج البحث: ${visibleItems.length} صنف`
                        : `Search results: ${visibleItems.length} items`}
                    </p>
                  ) : (
                    <div className="mt-1.5">
                      {(isMulti || venueMode === 'both') && (
                        <p
                          className={`mb-1 flex items-center gap-1 text-[9.5px] font-bold ${mutedText}`}
                          data-testid="phone-subtabs-label"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accentColor }}
                          />
                          <span>
                            {lang === 'ar'
                              ? 'أقسامك المختارة — اضغط للتبديل:'
                              : 'Your sections — tap to switch:'}
                          </span>
                        </p>
                      )}
                      <div
                        className="smh-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
                        data-testid="phone-menu-subtabs"
                      >
                        {menuTabs.map((tab) => {
                          const selected = activeMenuTab.id === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setActiveMenuTabId(tab.id)}
                              aria-pressed={selected}
                              className={`min-h-[26px] shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 text-[10px] font-extrabold transition-all ${
                                selected
                                  ? isLight
                                    ? 'border-[#020D1E] bg-[#020D1E] text-[#FCD978] shadow-sm'
                                    : logoPalette?.accent
                                    ? 'text-white shadow-sm'
                                    : 'border-[#DBA434] bg-[#DBA434] text-[#020D1E] shadow-sm'
                                  : isLight
                                  ? 'border-[#D7CCB8] bg-white text-[#4A5563]'
                                  : 'border-white/20 bg-white/[0.04] text-[#E2E6EC]'
                              }`}
                              style={
                                selected && !isLight && logoPalette?.accent
                                  ? {
                                      borderColor: accentColor,
                                      backgroundColor: accentColor,
                                      color: accentInkColor,
                                    }
                                  : undefined
                              }
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                )}

                {/* ===== VIEW: SINGLE-OFFER AD CAMPAIGN LANDING ===== */}
                {phonePageMode === 'campaign' && campaignOffer ? (
                  <div
                    key={`campaign-${safeCampaignKey}`}
                    className="smh-list-in flex-1 space-y-2.5 overflow-y-auto px-3 py-2.5"
                    data-testid="phone-campaign-view"
                  >
                    {/* Multi-specialty offer switcher (every selected specialty gets its own ad offer!) */}
                    {isMulti && (
                      <div
                        className="smh-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
                        data-testid="campaign-specialty-tabs"
                      >
                        {safeCategories.map((catKey) => {
                          const catMeta = getDemoCategoryMeta(catKey);
                          const isActive = catKey === safeCampaignKey;
                          return (
                            <button
                              key={catKey}
                              type="button"
                              onClick={() => {
                                setActiveCampaignKey(catKey);
                                setActiveOfferIdx(0);
                                showIslandToast(
                                  lang === 'ar'
                                    ? `عرض ${catMeta.label.ar}`
                                    : `${catMeta.label.en} offer`
                                );
                              }}
                              aria-pressed={isActive}
                              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[9.5px] font-extrabold transition-all active:scale-95 ${
                                isActive
                                  ? 'border-[#DBA434] bg-[#DBA434] text-[#020D1E] shadow-sm'
                                  : isLight
                                  ? 'border-[#D7CCB8] bg-white text-[#4A5563]'
                                  : 'border-white/20 bg-white/[0.04] text-[#E2E6EC]'
                              }`}
                            >
                              {lang === 'ar' ? `عرض ${catMeta.label.ar}` : `${catMeta.label.en} Offer`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Single-specialty swappable offer variants (Duo / Solo / Feast / Value) */}
                    {campaignOffersList.length > 1 && (
                      <div
                        className="smh-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
                        data-testid="phone-offer-variant-tabs"
                      >
                        {campaignOffersList.map((variant, idx) => {
                          const isSelected = idx === safeOfferIdx;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() => {
                                setActiveOfferIdx(idx);
                                showIslandToast(variant.shortLabel[lang]);
                              }}
                              aria-pressed={isSelected}
                              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-2 py-0.5 text-[9.5px] font-extrabold transition-all active:scale-95 ${
                                isSelected
                                  ? isLight
                                    ? 'border-[#020D1E] bg-[#020D1E] text-[#FCD978]'
                                    : 'border-[#FCD978] bg-[#FCD978]/18 text-[#FCD978]'
                                  : isLight
                                  ? 'border-[#D7CCB8] bg-white text-[#4A5563]'
                                  : 'border-white/15 bg-white/[0.04] text-[#D3D3D3]'
                              }`}
                            >
                              {variant.shortLabel[lang]}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Vivid Offer Hero Card with Real Food Photo */}
                    <div
                      className={`group overflow-hidden rounded-xl border transition-colors ${cardBg}`}
                    >
                      <div className="relative h-[108px] w-full overflow-hidden bg-[#020D1E]">
                        <img
                          key={campaignOffer.bundleItem.image}
                          src={campaignOffer.bundleItem.image}
                          alt={campaignOffer.headline[lang]}
                          loading="eager"
                          decoding="sync"
                          className="smh-fade-in h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/40 to-transparent" />

                        <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#DBA434] px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#020D1E] shadow-md">
                            <Megaphone className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'إعلان · عرض النهاردة' : 'Ad · Today Offer'}</span>
                          </span>
                          <span className="rounded-md bg-emerald-600/90 px-1.5 py-0.5 text-[8.5px] font-extrabold text-white shadow-md tabular-nums">
                            {lang === 'ar'
                              ? `وفّر ${campaignOffer.savings} ج.م`
                              : `Save ${campaignOffer.savings} EGP`}
                          </span>
                        </div>

                        <div className="absolute inset-x-2.5 bottom-1.5 flex items-end justify-between gap-2 text-white">
                          <h4 className="line-clamp-2 text-[11.5px] font-extrabold leading-tight [text-shadow:0_2px_8px_rgba(2,13,30,0.95)]">
                            {campaignOffer.headline[lang]}
                          </h4>
                        </div>
                      </div>

                      <div className="px-2.5 pb-2.5 pt-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className="text-[19px] font-extrabold leading-none tabular-nums"
                              style={{ color: accentTextColor }}
                            >
                              {formatDemoPrice(campaignOffer.offerPrice, lang)}
                            </span>
                            <span className={`text-[10.5px] font-bold line-through tabular-nums ${mutedText}`}>
                              {formatDemoPrice(campaignOffer.originalPrice, lang)}
                            </span>
                          </div>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${
                              isLight ? 'bg-black/5 text-[#4A5563]' : 'bg-white/10 text-[#D3D3D3]'
                            }`}
                          >
                            {lang === 'ar' ? 'أسعار تجريبية' : 'Demo prices'}
                          </span>
                        </div>

                        <div
                          className={`mt-1.5 flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[9.5px] font-bold ${
                            isLight
                              ? 'border-[#D7CCB8] bg-[#FBF8F1] text-[#1E293B]'
                              : 'border-white/10 bg-[#020D1E]/85 text-[#E6EBF0]'
                          }`}
                          data-testid="campaign-honest-countdown"
                        >
                          <Clock
                            className="h-3 w-3 shrink-0"
                            style={{ color: accentTextColor }}
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">{countdown.label}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(campaignOffer.bundleItem)}
                          data-testid="campaign-add-bundle-btn"
                          className="mt-2 inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#DBA434] px-3 text-[11px] font-extrabold text-[#020D1E] shadow-md transition-all hover:bg-[#FCD978] active:scale-[0.97]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isStoreOpen
                              ? lang === 'ar'
                                ? 'أضف العرض للطلب'
                                : 'Add Offer to Order'
                              : lang === 'ar'
                              ? 'احجز العرض (طلب مسبق)'
                              : 'Reserve Offer (Pre-order)'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* What's Inside the Offer (with real dish thumbnails!) */}
                    <div className={`rounded-xl border p-2.5 ${cardBg}`}>
                      <p className="text-[10px] font-extrabold" style={{ color: accentTextColor }}>
                        {lang === 'ar' ? 'اللي جوه العرض' : 'What is inside'}
                      </p>
                      <ul className="mt-1.5 space-y-1.5 text-[10px]">
                        {campaignOffer.contents.map((row, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <img
                                src={row.image}
                                alt={row.label[lang]}
                                className={`h-7 w-7 shrink-0 rounded-md border object-cover ${
                                  isLight ? 'border-[#E4DAC7]' : 'border-white/10'
                                }`}
                              />
                              <span className="truncate font-semibold">{row.label[lang]}</span>
                            </div>
                            <span className={`shrink-0 text-[9px] font-bold ${mutedText}`}>
                              {row.qtyLabel[lang]}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Max 3 Quick Add-ons */}
                    {campaignOffer.upsells.length > 0 && (
                      <div className={`rounded-xl border p-2.5 ${cardBg}`}>
                        <p className="text-[10px] font-extrabold" style={{ color: accentTextColor }}>
                          {lang === 'ar'
                            ? 'ناس بتطلب معاها (3 أصناف بس)'
                            : 'Often added (3 quick picks)'}
                        </p>
                        <div className="mt-1.5 space-y-1.5">
                          {campaignOffer.upsells.map((up) => (
                            <div
                              key={up.id}
                              className="flex items-center justify-between gap-2 text-[10px]"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <img
                                  src={up.image}
                                  alt={up.name[lang]}
                                  className="h-7 w-7 shrink-0 rounded-md object-cover"
                                />
                                <span className="truncate font-bold">{up.name[lang]}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <span className="font-extrabold tabular-nums" style={{ color: accentTextColor }}>
                                  {formatDemoPrice(up.price, lang)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdd(up)}
                                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-[#DBA434] text-[#020D1E] transition-transform hover:bg-[#FCD978] active:scale-90"
                                  aria-label={up.name[lang]}
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Multi-Specialty Other Offers & Menu Starting Prices */}
                    {isMulti && otherSectionOffers.length > 0 && (
                      <div className={`rounded-xl border p-2.5 ${cardBg}`} data-testid="phone-other-offers-list">
                        <p className="text-[10px] font-extrabold" style={{ color: accentTextColor }}>
                          {lang === 'ar' ? 'عروض أقسامك التانية' : 'Other section offers'}
                        </p>
                        <div className="mt-1.5 space-y-1.5">
                          {otherSectionOffers.map(({ key: sKey, meta: sMeta, minPrice, offer: sOffer }) => {
                            if (!sOffer) return null;
                            return (
                              <button
                                key={sKey}
                                type="button"
                                onClick={() => setActiveCampaignKey(sKey)}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-start transition-colors hover:border-[#DBA434] ${dividerLine}`}
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <img
                                    src={sOffer.bundleItem.image}
                                    alt={sMeta.label[lang]}
                                    className="h-7 w-7 shrink-0 rounded-md object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-[10px] font-extrabold">
                                      {lang === 'ar' ? `عرض ${sMeta.label.ar}` : `${sMeta.label.en} offer`}
                                    </p>
                                    <p className={`truncate text-[8.5px] font-semibold ${mutedText}`}>
                                      {lang === 'ar'
                                        ? `المنيو من ${minPrice} ج`
                                        : `Menu from ${minPrice} EGP`}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className="shrink-0 text-[10px] font-extrabold tabular-nums"
                                  style={{ color: accentTextColor }}
                                >
                                  {formatDemoPrice(sOffer.offerPrice, lang)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Source code transparency */}
                    <div className={`rounded-lg border border-dashed px-2.5 py-1.5 text-[9px] leading-relaxed ${dividerLine} ${mutedText}`}>
                      <span
                        className="inline-flex items-center gap-1 font-bold"
                        style={{ color: accentTextColor }}
                      >
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>
                          {lang === 'ar'
                            ? `كود الحملة: ${activeSourceCode}`
                            : `Source tag: ${activeSourceCode}`}
                        </span>
                      </span>{' '}
                      —{' '}
                      {lang === 'ar'
                        ? 'يتكتب تلقائياً في رسالة واتساب عشان تعرف مصدر الطلب.'
                        : 'appended to WhatsApp order so you know which ad converted.'}
                    </div>

                    {/* Direct Full-Screen Branded Preview Trigger + Full Menu Backlink */}
                    <div className="grid grid-cols-1 gap-1.5">
                      {onOpenFullPreview && (
                        <button
                          type="button"
                          onClick={() => onOpenFullPreview('campaign', 'offers')}
                          data-testid="phone-open-full-campaign-btn"
                          className="inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#DBA434]/70 bg-[#081C40] px-2.5 text-[10px] font-extrabold text-[#FCD978] transition-colors hover:bg-[#DBA434] hover:text-[#020D1E] active:scale-[0.98]"
                        >
                          <span>
                            {lang === 'ar'
                              ? 'افتح التطبيق كامل بهويتك ←'
                              : 'Open full ordering app →'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSyncedPhonePageMode('full')}
                        className={`w-full cursor-pointer rounded-lg border py-1.5 text-[10px] font-bold transition-colors hover:border-[#DBA434] ${dividerLine} ${mutedText}`}
                      >
                        {lang === 'ar' ? 'شوف المنيو كامل' : 'Browse full menu'}
                      </button>
                    </div>
                  </div>
                ) : (
                /* Dish Cards List */
                <div
                  key={`${activeMenuTab.id}-${selectionKey}-${isSearching ? 'search' : 'browse'}`}
                  className="smh-list-in flex-1 space-y-2 overflow-y-auto px-3 py-2.5"
                >
                  {visibleItems.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                      <Search className={`h-8 w-8 opacity-60 ${mutedText}`} aria-hidden="true" />
                      <p className="mt-2.5 text-xs font-extrabold">
                        {lang === 'ar' ? 'مفيش صنف بالاسم ده' : 'No matching items found'}
                      </p>
                      <p className={`mt-1 text-[10.5px] ${mutedText}`}>
                        {lang === 'ar'
                          ? 'جرّب كلمة أبسط أو امسح البحث لعرض المنيو كامل.'
                          : 'Try another keyword or clear search to browse everything.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className={`mt-3 cursor-pointer rounded-lg px-3.5 py-1.5 text-[10.5px] font-bold ${
                          isLight ? 'bg-[#020D1E] text-[#FCD978]' : 'bg-[#DBA434] text-[#020D1E]'
                        }`}
                      >
                        {lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                      </button>
                    </div>
                  ) : (
                    visibleItems.map((item) => {
                      const qty = getQtyInCart(item.id);
                      const isSoldOut = item.id === soldOutItemId;
                      return (
                        <article
                          key={item.id}
                          data-testid={isSoldOut ? 'demo-sold-out-item' : undefined}
                          className={`flex gap-2.5 rounded-xl border p-2 transition-colors ${cardBg} ${
                            isSoldOut ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="relative h-[70px] w-[70px] shrink-0 overflow-hidden rounded-lg bg-[#081C40]">
                            <img
                              src={item.image}
                              alt={item.name[lang]}
                              className="h-full w-full object-cover"
                              loading="eager"
                              decoding="sync"
                            />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-1">
                                <h4 className="truncate text-[11.5px] font-extrabold">
                                  {item.name[lang]}
                                </h4>
                                {isSoldOut ? (
                                  <span
                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-extrabold ${
                                      isLight
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-rose-500/20 text-rose-300'
                                    }`}
                                  >
                                    {lang === 'ar' ? 'خلصان النهاردة' : 'Sold out'}
                                  </span>
                                ) : item.tag ? (
                                  <span
                                    className="shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-bold"
                                    style={{
                                      backgroundColor: accentBadgeBg,
                                      color: accentTextColor,
                                    }}
                                  >
                                    {item.tag[lang]}
                                  </span>
                                ) : null}
                              </div>
                              <p
                                className={`mt-0.5 line-clamp-2 text-[9.5px] leading-snug ${mutedText}`}
                              >
                                {item.desc[lang]}
                              </p>
                            </div>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <span
                                className="text-[11.5px] font-extrabold tabular-nums"
                                style={{ color: isSoldOut ? undefined : accentTextColor }}
                              >
                                {formatDemoPrice(item.price, lang)}
                              </span>

                              {isSoldOut ? (
                                <span
                                  className={`rounded-lg border px-2 py-1 text-[9.5px] font-bold ${dividerLine} ${mutedText}`}
                                >
                                  {lang === 'ar' ? 'غير متاح حالياً' : 'Unavailable'}
                                </span>
                              ) : qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleAdd(item)}
                                  aria-label={
                                    lang === 'ar'
                                      ? `أضف ${item.name.ar} للسلة`
                                      : `Add ${item.name.en} to cart`
                                  }
                                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-bold transition-transform active:scale-95"
                                  style={{
                                    backgroundColor: logoPalette?.accent
                                      ? logoPalette.accent
                                      : isLight
                                      ? '#020D1E'
                                      : '#DBA434',
                                    color: logoPalette?.accent
                                      ? accentInkColor
                                      : isLight
                                      ? '#FCD978'
                                      : '#020D1E',
                                  }}
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                  <span>{lang === 'ar' ? 'أضف' : 'Add'}</span>
                                </button>
                              ) : (
                                <div
                                  className={`inline-flex items-center gap-1 rounded-lg border p-0.5 ${
                                    isLight
                                      ? 'border-[#020D1E]/20 bg-[#F4EFE4]'
                                      : 'border-[#DBA434]/45 bg-[#020D1E]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleQty(item.id, -1)}
                                    aria-label={
                                      lang === 'ar'
                                        ? `تقليل ${item.name.ar}`
                                        : `Decrease ${item.name.en}`
                                    }
                                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                  >
                                    <Minus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-[16px] text-center text-[11px] font-extrabold tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleQty(item.id, 1)}
                                    aria-label={
                                      lang === 'ar'
                                        ? `زيادة ${item.name.ar}`
                                        : `Increase ${item.name.en}`
                                    }
                                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                  >
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
                )}
              </>
            )}

            {/* ===== VIEW: CART + LIGHT OPTIONAL CHECKOUT ===== */}
            {activeTab === 'cart' && (
              <>
                <div className={`shrink-0 border-b px-3.5 pb-2.5 pt-2 ${dividerLine}`}>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('menu')}
                      className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold hover:underline ${mutedText}`}
                    >
                      <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'المنيو' : 'Menu'}</span>
                    </button>
                    <p className="text-xs font-extrabold">
                      {lang === 'ar' ? 'سلة الطلب وبيانات خفيفة' : 'Cart & Quick Details'}
                    </p>
                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={cart.length === 0}
                      className={`inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold hover:underline disabled:opacity-40 ${mutedText}`}
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'تفريغ' : 'Clear'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-2.5">
                  {cart.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                      <ShoppingBag className={`h-9 w-9 ${mutedText}`} aria-hidden="true" />
                      <p className="mt-3 text-sm font-extrabold">
                        {lang === 'ar' ? 'السلة فاضية حالياً' : 'Your cart is empty'}
                      </p>
                      <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                        {lang === 'ar'
                          ? 'ارجع للمنيو وأضف صنف واحد عشان تجرب رسالة واتساب فوراً.'
                          : 'Go back and add an item to test the WhatsApp order flow.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('menu')}
                        className={`mt-4 inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-lg px-4 text-xs font-bold ${
                          isLight ? 'bg-[#020D1E] text-[#FCD978]' : 'bg-[#DBA434] text-[#020D1E]'
                        }`}
                      >
                        {lang === 'ar' ? 'ارجع للمنيو' : 'Back to Menu'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="space-y-1.5">
                        {cart.map((entry) => (
                          <div
                            key={entry.item.id}
                            className={`flex items-center gap-2 rounded-xl border p-1.5 ${cardBg}`}
                          >
                            <img
                              src={entry.item.image}
                              alt={entry.item.name[lang]}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-bold">
                                {entry.item.name[lang]}
                              </p>
                              <p className={`text-[10px] tabular-nums ${mutedText}`}>
                                {formatDemoPrice(entry.item.price, lang)} × {entry.quantity} ={' '}
                                <strong style={{ color: accentTextColor }}>
                                  {formatDemoPrice(entry.item.price * entry.quantity, lang)}
                                </strong>
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <div
                                className={`inline-flex items-center gap-0.5 rounded-lg border p-0.5 ${
                                  isLight
                                    ? 'border-[#020D1E]/18 bg-[#F4EFE4]'
                                    : 'border-[#DBA434]/38 bg-[#020D1E]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleQty(entry.item.id, -1)}
                                  aria-label={
                                    lang === 'ar'
                                      ? `إنقاص ${entry.item.name.ar}`
                                      : `Decrease ${entry.item.name.en}`
                                  }
                                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                >
                                  <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                                </button>
                                <span
                                  className="min-w-[16px] text-center text-[11px] font-extrabold tabular-nums"
                                  data-testid={`phone-cart-qty-${entry.item.id}`}
                                >
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQty(entry.item.id, 1)}
                                  aria-label={
                                    lang === 'ar'
                                      ? `زيادة ${entry.item.name.ar}`
                                      : `Increase ${entry.item.name.en}`
                                  }
                                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                >
                                  <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemove(entry.item.id)}
                                aria-label={
                                  lang === 'ar'
                                    ? `حذف ${entry.item.name.ar}`
                                    : `Remove ${entry.item.name.en}`
                                }
                                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-rose-400 hover:bg-rose-500/15"
                              >
                                <X className="h-2.5 w-2.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Free Delivery Progress Bar (Demo Example) */}
                      <div
                        data-testid="phone-free-delivery-bar"
                        className={`rounded-xl border px-2.5 py-2 ${
                          freeDelivery.unlocked
                            ? 'border-emerald-400/55 bg-emerald-500/12'
                            : isLight
                            ? 'border-[#DBA434]/45 bg-[#FFF8E8]'
                            : 'border-[#DBA434]/35 bg-[#081C40]/90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
                          <span
                            className={
                              freeDelivery.unlocked
                                ? isLight
                                  ? 'text-emerald-800'
                                  : 'text-emerald-300'
                                : isLight
                                ? 'text-[#7C4F10]'
                                : 'text-[#FCD978]'
                            }
                          >
                            {freeDelivery.unlocked
                              ? lang === 'ar'
                                ? '✓ وصلت للتوصيل المجاني (مثال)'
                                : '✓ Free delivery unlocked (demo)'
                              : lang === 'ar'
                              ? `باقي ${formatDemoPrice(freeDelivery.remaining, lang)} للتوصيل المجاني`
                              : `Add ${formatDemoPrice(freeDelivery.remaining, lang)} for free delivery`}
                          </span>
                          <span className={`tabular-nums text-[9.5px] ${mutedText}`}>
                            {freeDelivery.progressPct}%
                          </span>
                        </div>
                        <div
                          className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
                            isLight ? 'bg-black/10' : 'bg-white/12'
                          }`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              freeDelivery.unlocked ? 'bg-emerald-400' : ''
                            }`}
                            style={{
                              width: `${freeDelivery.progressPct}%`,
                              backgroundColor: freeDelivery.unlocked
                                ? undefined
                                : accentColor,
                            }}
                          />
                        </div>
                      </div>

                      {/* Smart 1-Tap Side/Add-On Upsell Strip */}
                      {upsellSuggestions.length > 0 && (
                        <div className={`rounded-xl border border-dashed p-2.5 ${cardBg}`}>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <p
                              className="text-[10.5px] font-extrabold"
                              style={{ color: accentTextColor }}
                            >
                              {freeDelivery.unlocked
                                ? lang === 'ar'
                                  ? 'كمّل طلبك بإضافة سريعة'
                                  : 'Complete your order'
                                : lang === 'ar'
                                ? 'أضف إضافات وقرّب للتوصيل المجاني'
                                : 'Add extras to unlock free delivery'}
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveTab('menu')}
                              className={`cursor-pointer text-[9.5px] font-bold hover:underline ${mutedText}`}
                            >
                              {lang === 'ar' ? '+ المنيو' : '+ Menu'}
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {upsellSuggestions.map((suggested) => (
                              <div
                                key={suggested.id}
                                className={`flex items-center gap-2 rounded-lg border p-1.5 ${dividerLine}`}
                              >
                                <img
                                  src={suggested.image}
                                  alt={suggested.name[lang]}
                                  className="h-9 w-9 shrink-0 rounded-md object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[10.5px] font-bold leading-tight">
                                    {suggested.name[lang]}
                                  </p>
                                  <p
                                    className="text-[10px] font-extrabold tabular-nums"
                                    style={{ color: accentTextColor }}
                                  >
                                    {formatDemoPrice(suggested.price, lang)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleAdd(suggested)}
                                  data-testid="cart-upsell-add"
                                  aria-label={
                                    lang === 'ar'
                                      ? `أضف ${suggested.name.ar} للسلة`
                                      : `Add ${suggested.name.en} to cart`
                                  }
                                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-[10px] font-extrabold transition-transform active:scale-95"
                                  style={{
                                    backgroundColor: logoPalette?.accent
                                      ? logoPalette.accent
                                      : isLight
                                      ? '#020D1E'
                                      : '#DBA434',
                                    color: logoPalette?.accent
                                      ? accentInkColor
                                      : isLight
                                      ? '#FCD978'
                                      : '#020D1E',
                                  }}
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                  <span>{lang === 'ar' ? 'أضف' : 'Add'}</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Frictionless Optional Quick Details */}
                      <div className={`rounded-xl border p-2.5 ${cardBg}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-extrabold" style={{ color: accentTextColor }}>
                            {lang === 'ar'
                              ? 'بيانات سريعة (كلها اختيارية)'
                              : 'Quick details (all optional)'}
                          </p>
                          <button
                            type="button"
                            onClick={openMessageTab}
                            className={`cursor-pointer text-[10px] font-bold underline underline-offset-2 ${mutedText}`}
                          >
                            {lang === 'ar' ? 'تخطّي ←' : 'Skip →'}
                          </button>
                        </div>

                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setOrderType('delivery')}
                            aria-pressed={orderType === 'delivery'}
                            data-testid="order-type-delivery"
                            className={`inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border text-[10.5px] font-bold transition-colors ${
                              orderType === 'delivery'
                                ? isLight
                                  ? 'border-[#020D1E] bg-[#020D1E] text-[#FCD978]'
                                  : 'border-[#DBA434] bg-[#DBA434]/20 text-[#FCD978]'
                                : `${dividerLine} ${mutedText}`
                            }`}
                          >
                            <Bike className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'دليفري' : 'Delivery'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setOrderType('pickup')}
                            aria-pressed={orderType === 'pickup'}
                            data-testid="order-type-pickup"
                            className={`inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border text-[10.5px] font-bold transition-colors ${
                              orderType === 'pickup'
                                ? isLight
                                  ? 'border-[#020D1E] bg-[#020D1E] text-[#FCD978]'
                                  : 'border-[#DBA434] bg-[#DBA434]/20 text-[#FCD978]'
                                : `${dividerLine} ${mutedText}`
                            }`}
                          >
                            <Store className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'استلام فرع' : 'Pickup'}</span>
                          </button>
                        </div>

                        <div className="mt-2 space-y-1.5">
                          <input
                            type="text"
                            maxLength={40}
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder={lang === 'ar' ? 'اسمك (اختياري)' : 'Your name (optional)'}
                            data-testid="demo-customer-name"
                            className={`h-8 w-full rounded-lg border px-2.5 text-[11px] font-semibold focus:border-[#DBA434] focus:outline-none ${
                              isLight
                                ? 'border-[#D7CCB8] bg-[#FBF8F1] text-[#17202B] placeholder-[#8C95A2]'
                                : 'border-white/15 bg-[#020D1E]/90 text-white placeholder-[#D3D3D3]/45'
                            }`}
                          />
                          <input
                            type="text"
                            maxLength={80}
                            value={addressOrNote}
                            onChange={(e) => setAddressOrNote(e.target.value)}
                            placeholder={
                              orderType === 'delivery'
                                ? lang === 'ar'
                                  ? 'المنطقة أو ملاحظة (مثلاً: كفر عبده - بدون شطة)'
                                  : 'Area or note (e.g. Smouha - no spice)'
                                : lang === 'ar'
                                ? 'ملاحظة للفرع (مثلاً: استلام بعد 20 دقيقة)'
                                : 'Note (e.g. picking up in 20 mins)'
                            }
                            data-testid="demo-customer-note"
                            className={`h-8 w-full rounded-lg border px-2.5 text-[11px] font-semibold focus:border-[#DBA434] focus:outline-none ${
                              isLight
                                ? 'border-[#D7CCB8] bg-[#FBF8F1] text-[#17202B] placeholder-[#8C95A2]'
                                : 'border-white/15 bg-[#020D1E]/90 text-white placeholder-[#D3D3D3]/45'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ===== VIEW: AUTHENTIC WHATSAPP CHAT SIMULATION ===== */}
            {activeTab === 'message' && (
              <>
                <div className="flex shrink-0 items-center gap-2.5 bg-[#075E54] px-3 py-2 text-white">
                  <button
                    type="button"
                    onClick={() => setActiveTab('cart')}
                    aria-label={lang === 'ar' ? 'الرجوع لتعديل الطلب' : 'Back to edit order'}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-white/10"
                  >
                    <BackArrow className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {renderLogoBadge('h-8 w-8 rounded-full border border-white/25', 'h-4 w-4')}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold leading-tight">{displayBrand}</p>
                    <p className="truncate text-[9.5px] text-emerald-100/90">
                      {lang === 'ar' ? 'معاينة واتساب · متاح للعرض' : 'WhatsApp preview · Demo mode'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    disabled={cart.length === 0}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2 text-[10px] font-bold text-white transition-colors hover:bg-white/25 disabled:opacity-40"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>{lang === 'ar' ? 'نُسخت' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div
                  className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-3"
                  style={{
                    backgroundColor: '#0B141A',
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                  }}
                >
                  <div className="space-y-2">
                    <div className="mx-auto w-fit rounded-lg bg-[#182229] px-2.5 py-0.5 text-[9px] font-bold text-[#8696A0]">
                      {lang === 'ar' ? 'اليوم · محاكاة وصول الطلب' : 'Today · Order arrival preview'}
                    </div>

                    <div
                      key={messageTick}
                      className="smh-wa-arrive ms-auto max-w-[95%] rounded-2xl rounded-se-sm bg-[#005C4B] px-3 py-2.5 text-[11px] leading-relaxed text-[#E9EDEF] shadow-md"
                      data-testid="whatsapp-preview-bubble"
                    >
                      <div className="whitespace-pre-wrap tabular-nums">{waPreviewText}</div>
                      <div
                        dir="ltr"
                        className="mt-1.5 flex items-center justify-end gap-1 text-[9px] text-[#99BEB7]"
                      >
                        <span className="tabular-nums">{formattedTime}</span>
                        <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" aria-hidden="true" />
                      </div>
                    </div>

                    <p className="rounded-lg bg-[#182229]/90 px-2.5 py-1.5 text-[9.5px] leading-relaxed text-[#9DB0B9]">
                      {lang === 'ar'
                        ? 'شفافية: دي محاكاة شكل وصول الرسالة لصاحب المطعم — لم يتم إرسال أي طلب فعلي.'
                        : 'Demo only: this simulates how the order reaches the restaurant — no real order is sent.'}
                    </p>
                  </div>

                  <div className="mt-3 rounded-xl border border-[#DBA434]/45 bg-[#041229]/95 p-2.5 text-center">
                    <p className="text-[10.5px] font-bold text-[#FCD978]">
                      {lang === 'ar'
                        ? `عجبك شكل «${displayBrand}» كده؟`
                        : `Like how "${displayBrand}" looks?`}
                    </p>
                    <a
                      href={agencyCloseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="phone-agency-whatsapp-cta"
                      className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#DBA434] px-3 text-[11px] font-extrabold text-[#020D1E] transition-colors hover:bg-[#FCD978]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'ar'
                          ? 'اطلب منيو مطعمك على واتساب'
                          : 'Order This Menu on WhatsApp'}
                      </span>
                    </a>
                  </div>
                </div>
              </>
            )}

            {/* Sticky Bottom Bar inside iPhone */}
            {activeTab !== 'message' && (
              <div
                className={`shrink-0 border-t px-3.5 py-2.5 ${dividerLine} ${
                  isLight ? 'bg-[#F4EFE4]' : 'bg-[#020D1E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className={`text-[9.5px] font-semibold ${mutedText}`}>
                      {lang === 'ar'
                        ? `الإجمالي (${
                            cartCount === 1
                              ? 'صنف واحد'
                              : cartCount === 2
                                ? 'صنفين'
                                : cartCount >= 3 && cartCount <= 10
                                  ? `${cartCount} أصناف`
                                  : `${cartCount} صنف`
                          })`
                        : `Total (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
                    </p>
                    <p
                      className={`text-sm font-extrabold tabular-nums ${cartPulse ? 'smh-pop' : ''}`}
                      data-testid="phone-total-amount"
                      style={{ color: accentTextColor }}
                    >
                      {formatDemoPrice(cartTotal, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (activeTab === 'menu' ? setActiveTab('cart') : openMessageTab())}
                    data-testid="phone-primary-step-btn"
                    className="smh-btn-glow inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-[10.5px] font-bold transition-colors"
                    style={{
                      backgroundColor: logoPalette?.accent ? logoPalette.accent : '#074C40',
                      color: logoPalette?.accent ? accentInkColor : '#ffffff',
                    }}
                  >
                    {activeTab === 'menu' ? (
                      <>
                        <ShoppingBag
                          className={`h-3.5 w-3.5 ${logoPalette?.accent ? '' : 'text-[#FCD978]'}`}
                          aria-hidden="true"
                        />
                        <span>{lang === 'ar' ? 'كمّل الطلب' : 'Continue'}</span>
                      </>
                    ) : (
                      <>
                        <MessageSquareText
                          className={`h-3.5 w-3.5 ${logoPalette?.accent ? '' : 'text-[#FCD978]'}`}
                          aria-hidden="true"
                        />
                        <span>{lang === 'ar' ? 'جهّز رسالة واتساب' : 'Send Preview'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Authentic iPhone Home Indicator Bar */}
            <div
              className={`flex shrink-0 items-center justify-center pb-1.5 pt-1 ${
                activeTab === 'message'
                  ? 'bg-[#0B141A]'
                  : isLight
                  ? 'bg-[#F4EFE4]'
                  : 'bg-[#020D1E]'
              }`}
              aria-hidden="true"
            >
              <span
                className={`h-[4px] w-28 rounded-full ${
                  activeTab === 'message' || !isLight ? 'bg-white/35' : 'bg-[#17202B]/30'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
