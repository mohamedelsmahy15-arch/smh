import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Flame,
  ImagePlus,
  LayoutGrid,
  MapPin,
  Megaphone,
  MessageCircle,
  Minus,
  Moon,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  Tag,
  Trash2,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  DEFAULT_HERO_SPECIALTY,
  DEMO_CATEGORIES,
  DEMO_FREE_DELIVERY_THRESHOLD,
  filterDemoMenuItems,
  getDemoCategoryMeta,
  getDemoItemsForCategory,
  getDemoItemsForSubTab,
  getSearchableItemsForSelection,
  getSmartUpsellsForCart,
  getVenueModeLabel,
  type DemoMenuItem,
  type HeroDemoCategoryKey,
} from '../../data/smhDemoMenuData';
import { captureAndGetUtm, formatUtmLabel } from '../../../js/whatsapp.js';
import { loadPreviewLogoData, savePreviewLogoData } from '../../utils/smhComboBuilder';
import {
  addItemToDemoCart,
  buildCampaignDemoOffer,
  buildCampaignDemoOffersList,
  buildDemoWhatsAppOrderPreview,
  clearDemoCart,
  DEMO_BRANCHES,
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
import {
  analyzeLogoDataUrl,
  loadPreviewLogoPalette,
  pickReadableAccentForSurface,
  pickReadableInk,
  savePreviewLogoPalette,
  type LogoPalette,
} from '../../utils/smhLogoTheme';
import {
  buildPackageWhatsAppMessage,
  buildSmhWhatsAppUrl,
  type SmhRouteState,
} from '../../utils/smhSite';
import { BrandLogoMark } from '../BrandLogoMark';

interface SmhCampaignLandingPageProps {
  route: SmhRouteState;
  onBackToSite: () => void;
  onSwitchToFull: () => void;
  onSwitchToFullMenu?: () => void;
}

interface MenuTabDef {
  id: string;
  label: string;
  heroKey: HeroDemoCategoryKey;
  kind: 'all' | 'single-main' | 'single-sides' | 'specialty' | 'cafe-corner';
}

function resolveCampaignSpecialties(route: SmhRouteState): HeroDemoCategoryKey[] {
  if (route.specialties.length > 0) {
    return route.specialties;
  }
  const bySample = DEMO_CATEGORIES.find((c) => c.previewSample === route.sample);
  if (bySample) return [bySample.key];
  return [DEFAULT_HERO_SPECIALTY];
}

export function SmhCampaignLandingPage({
  route,
  onBackToSite,
  onSwitchToFull,
}: SmhCampaignLandingPageProps) {
  const specialties = useMemo(() => resolveCampaignSpecialties(route), [route]);
  const isMulti = specialties.length > 1;
  const primaryKey = specialties[0];
  const venueMode = route.venue;

  // Primary app view: matches the iPhone sister tabs ("المنيو الكامل" | "صفحة العروض")
  const [appTab, setAppTab] = useState<'menu' | 'offers'>(route.appTab || 'menu');
  const [appTheme, setAppTheme] = useState<'dark' | 'light'>(route.appearance || 'dark');
  const [activeOfferKey, setActiveOfferKey] = useState<HeroDemoCategoryKey>(primaryKey);
  const [activeOfferIdx, setActiveOfferIdx] = useState<number>(0);
  const [activeMenuTabId, setActiveMenuTabId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [logoUrl, setLogoUrl] = useState<string | null>(() => loadPreviewLogoData(route.brand));
  const [logoPalette, setLogoPalette] = useState<LogoPalette | null>(() =>
    loadPreviewLogoPalette(route.brand)
  );

  useEffect(() => {
    setAppTab(route.appTab || 'menu');
  }, [route.appTab]);

  useEffect(() => {
    setAppTheme(route.appearance || 'dark');
  }, [route.appearance]);

  useEffect(() => {
    setLogoUrl(loadPreviewLogoData(route.brand));
    setLogoPalette(loadPreviewLogoPalette(route.brand));
  }, [route.brand]);

  useEffect(() => {
    if (!specialties.includes(activeOfferKey)) {
      setActiveOfferKey(primaryKey);
    }
    setActiveOfferIdx(0);
  }, [specialties, activeOfferKey, primaryKey]);

  const isLight = appTheme === 'light';
  const primaryMeta = getDemoCategoryMeta(primaryKey);
  const activeOfferMeta = getDemoCategoryMeta(activeOfferKey);
  const accent = logoPalette?.accent || (isLight ? '#B45309' : '#DBA434');
  const accentInk = pickReadableInk(accent);
  const accentText = pickReadableAccentForSurface(
    accent,
    isLight ? '#FBF8F1' : '#071630',
    4.5
  );
  const accentPillBg = isLight ? `${accentText}16` : `${accent}24`;

  const [brandName, setBrandName] = useState<string>(
    (route.brand || '').trim() || (isMulti ? 'اسم مطعمك' : primaryMeta.defaultBrand.ar)
  );
  const [editingBrand, setEditingBrand] = useState<boolean>(false);
  const [brandDraft, setBrandDraft] = useState<string>(brandName);

  useEffect(() => {
    const resolved =
      (route.brand || '').trim() || (isMulti ? 'اسم مطعمك' : primaryMeta.defaultBrand.ar);
    setBrandName(resolved);
    setBrandDraft(resolved);
  }, [route.brand, isMulti, primaryMeta.defaultBrand.ar]);

  const displayBrand = brandName;

  const [toast, setToast] = useState<string | null>(null);

  const commitBrandEdit = () => {
    const clean = brandDraft.trim().slice(0, 48);
    setEditingBrand(false);
    if (!clean) {
      setBrandDraft(brandName);
      return;
    }
    if (clean !== brandName) {
      setBrandName(clean);
      setBrandDraft(clean);
      savePreviewLogoData(logoUrl, clean);
      savePreviewLogoPalette(logoPalette, clean);
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        params.set('brand', clean);
        window.history.replaceState(
          {},
          '',
          `${window.location.pathname}?${params.toString()}${window.location.hash}`
        );
      }
      setToast(`✓ تم تحديث الاسم إلى «${clean}»`);
    }
  };

  const handleToggleAppTheme = () => {
    setAppTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (next === 'light') {
          params.set('appearance', 'light');
        } else {
          params.delete('appearance');
        }
        window.history.replaceState(
          {},
          '',
          `${window.location.pathname}?${params.toString()}${window.location.hash}`
        );
      }
      return next;
    });
  };

  const handleLogoFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setToast('اختار صورة بصيغة PNG أو JPG أو WebP أو SVG.');
      e.target.value = '';
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setToast('من فضلك اختار صورة أصغر من 4 ميجا.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const cleanBrand = brandName.trim() || null;
        setLogoUrl(dataUrl);
        savePreviewLogoData(dataUrl, cleanBrand);
        analyzeLogoDataUrl(dataUrl).then((palette) => {
          setLogoPalette(palette);
          savePreviewLogoPalette(palette, cleanBrand);
          setToast(
            palette
              ? `✓ تم تحديث اللوجو ومطابقة اللون (${palette.colorNameAr})`
              : '✓ تم تحديث اللوجو داخل المعاينة'
          );
        });
      }
    };
    reader.readAsDataURL(file);
  };

  // Update URL `?tab=` seamlessly when toggling between Menu and Offers
  const switchAppTab = (nextTab: 'menu' | 'offers') => {
    setAppTab(nextTab);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('mode', 'campaign');
      if (nextTab === 'offers') {
        params.set('tab', 'offers');
      } else {
        params.delete('tab');
      }
      window.history.replaceState(
        {},
        '',
        `${window.location.pathname}?${params.toString()}${window.location.hash}`
      );
    }
  };

  // Dynamic category tabs matching the iPhone menu behavior
  const menuTabs: MenuTabDef[] = useMemo(() => {
    if (!isMulti) {
      const list: MenuTabDef[] = [
        { id: 'all', label: 'الكل', heroKey: primaryKey, kind: 'all' },
        {
          id: 'main',
          label: primaryMeta.subTabs.main.ar,
          heroKey: primaryKey,
          kind: 'single-main',
        },
        {
          id: 'sides',
          label: primaryMeta.subTabs.sides.ar,
          heroKey: primaryKey,
          kind: 'single-sides',
        },
      ];
      if (venueMode === 'both') {
        list.push({
          id: 'cafe-corner',
          label: 'ركن الكافيه',
          heroKey: 'cafe',
          kind: 'cafe-corner',
        });
      }
      return list;
    }

    const list: MenuTabDef[] = [
      { id: 'all', label: 'كل الأقسام', heroKey: primaryKey, kind: 'all' },
      ...specialties.map((catKey) => ({
        id: `cat-${catKey}`,
        label: getDemoCategoryMeta(catKey).label.ar,
        heroKey: catKey,
        kind: 'specialty' as const,
      })),
    ];
    if (venueMode === 'both' && !specialties.includes('cafe')) {
      list.push({
        id: 'cafe-corner',
        label: 'ركن الكافيه',
        heroKey: 'cafe',
        kind: 'cafe-corner',
      });
    }
    return list;
  }, [isMulti, primaryKey, primaryMeta.subTabs, specialties.join('|'), venueMode]);

  useEffect(() => {
    if (!menuTabs.some((t) => t.id === activeMenuTabId)) {
      setActiveMenuTabId('all');
    }
  }, [menuTabs, activeMenuTabId]);

  const activeMenuTab = menuTabs.find((t) => t.id === activeMenuTabId) || menuTabs[0];
  const isSearching = searchQuery.trim().length > 0;

  const searchPool = useMemo(
    () => getSearchableItemsForSelection(specialties, venueMode),
    [specialties.join('|'), venueMode]
  );

  const visibleItems: DemoMenuItem[] = useMemo(() => {
    if (isSearching) {
      return filterDemoMenuItems(searchPool, searchQuery);
    }
    if (activeMenuTab.kind === 'all') {
      return searchPool;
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

  // Mark one realistic sold-out main dish when browsing full lists
  const soldOutItemId = useMemo(() => {
    if (isSearching || activeMenuTab.kind === 'single-sides') return null;
    const mains = visibleItems.filter((i) => i.subTab === 'main');
    if (mains.length < 4) return null;
    return mains[mains.length - 1].id;
  }, [isSearching, activeMenuTab.kind, visibleItems]);

  // Active Offer bundles for "صفحة العروض" tab (2-3 swappable variants per specialty!)
  const offerItems = useMemo(() => getDemoItemsForCategory(activeOfferKey), [activeOfferKey]);
  const offersList = useMemo(
    () => buildCampaignDemoOffersList(offerItems, activeOfferKey, 'ar'),
    [offerItems, activeOfferKey]
  );
  const safeOfferIdx = activeOfferIdx < offersList.length ? activeOfferIdx : 0;
  const offer = offersList[safeOfferIdx] || null;

  // Order simulation state — pre-seed 1st dish so desktop side cart feels alive instantly
  const [orderType, setOrderType] = useState<DemoOrderType>('delivery');
  const [branchId, setBranchId] = useState<string>(DEMO_BRANCHES[0].id);
  const [isShopOpen, setIsShopOpen] = useState<boolean>(true);
  const [cart, setCart] = useState<DemoCartEntry[]>(() => {
    const starter: DemoCartEntry[] = [];
    const first = getDemoItemsForCategory(primaryKey)[0];
    if (first) starter.push({ item: first, quantity: 1 });
    return starter;
  });
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [mobileSheetTab, setMobileSheetTab] = useState<'cart' | 'whatsapp'>('cart');
  const [customerName, setCustomerName] = useState<string>('');
  const [addressOrNote, setAddressOrNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [capturedUtm] = useState<string>(() => {
    try {
      return formatUtmLabel(captureAndGetUtm('smh_demo'));
    } catch {
      return '';
    }
  });

  // Reset starter cart cleanly if route specialty set changes completely
  const selectionKey = `${venueMode}:${specialties.join(',')}`;
  useEffect(() => {
    const starter: DemoCartEntry[] = [];
    const first = getDemoItemsForCategory(primaryKey)[0];
    if (first) starter.push({ item: first, quantity: 1 });
    if (venueMode === 'both' && !specialties.includes('cafe')) {
      const cafeFirst = getDemoItemsForCategory('cafe')[0];
      if (cafeFirst) starter.push({ item: cafeFirst, quantity: 1 });
    }
    setCart(starter);
    setSearchQuery('');
  }, [selectionKey]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const countdown = useMemo(() => getHonestEndOfDayCountdown(now, 'ar'), [now]);
  const activeBranch = useMemo(
    () => DEMO_BRANCHES.find((b) => b.id === branchId) || DEMO_BRANCHES[0],
    [branchId]
  );

  const deliveryRange = useMemo(() => getDemoDeliveryFeeRange(), []);
  const allSpecialtyOffers = useMemo(
    () =>
      specialties
        .map((specKey) => {
          const items = getDemoItemsForCategory(specKey);
          const minPrice = items.length > 0 ? Math.min(...items.map((it) => it.price)) : 0;
          return {
            key: specKey,
            meta: getDemoCategoryMeta(specKey),
            minPrice,
            offer: buildCampaignDemoOffer(items, specKey, 'ar'),
          };
        })
        .filter((entry) => entry.offer !== null),
    [specialties.join('|')]
  );

  const cartCount = useMemo(() => getDemoCartCount(cart), [cart]);
  const cartTotal = useMemo(() => getDemoCartTotal(cart), [cart]);
  const freeDelivery = useMemo(
    () => getDemoFreeDeliveryProgress(cartTotal, DEMO_FREE_DELIVERY_THRESHOLD),
    [cartTotal]
  );

  const upsellSuggestions: DemoMenuItem[] = useMemo(() => {
    const cartItemIds = cart.map((e) => e.item.id);
    return getSmartUpsellsForCart(cartItemIds, specialties, 3);
  }, [cart, specialties.join('|')]);

  const bundleQty = offer
    ? cart.find((entry) => entry.item.id === offer.bundleItem.id)?.quantity || 0
    : 0;

  const activeSourceCode =
    appTab === 'offers' && offer
      ? capturedUtm || offer.sourceCode
      : capturedUtm || undefined;

  const showToast = (msg: string) => setToast(msg);

  const handleBranchChange = (nextId: string) => {
    setBranchId(nextId);
    const branch = DEMO_BRANCHES.find((b) => b.id === nextId);
    if (branch) {
      const mins = orderType === 'pickup' ? branch.pickupMin : branch.etaMin;
      showToast(
        orderType === 'pickup'
          ? `✓ فرع ${branch.label.ar} · جاهز خلال ${mins}د`
          : `✓ فرع ${branch.label.ar} · توصيل خلال ${mins}د`
      );
    }
  };

  const handleOrderTypeChange = (nextType: DemoOrderType) => {
    setOrderType(nextType);
    const mins = nextType === 'pickup' ? activeBranch.pickupMin : activeBranch.etaMin;
    showToast(
      nextType === 'pickup'
        ? `✓ استلام من فرع ${activeBranch.label.ar} · ${mins}د`
        : `✓ توصيل من فرع ${activeBranch.label.ar} · ${mins}د`
    );
  };

  const handleAddItem = (item: DemoMenuItem, label?: string) => {
    setCart((prev) => addItemToDemoCart(prev, item));
    showToast(`✓ اتضاف: ${label || item.name.ar}`);
  };

  const handleQty = (itemId: string, delta: number) => {
    setCart((prev) => updateDemoCartQuantity(prev, itemId, delta));
  };

  const handleRemove = (itemId: string) => {
    setCart((prev) => removeDemoCartItem(prev, itemId));
  };

  const handleClear = () => {
    setCart(clearDemoCart());
    showToast('تم تفريغ السلة');
  };

  const getQtyInCart = (id: string) => cart.find((e) => e.item.id === id)?.quantity || 0;

  const whatsappPreview = useMemo(
    () =>
      buildDemoWhatsAppOrderPreview({
        brandName: displayBrand,
        cart,
        lang: 'ar',
        customerName,
        orderType,
        branchName: activeBranch.label.ar,
        addressOrNote,
        freeDeliveryThreshold: DEMO_FREE_DELIVERY_THRESHOLD,
        sourceCode: activeSourceCode,
        isPreOrder: !isShopOpen,
      }),
    [
      displayBrand,
      cart,
      customerName,
      orderType,
      activeBranch,
      addressOrNote,
      activeSourceCode,
      isShopOpen,
    ]
  );

  const agencyWaUrl = route.tier
    ? buildSmhWhatsAppUrl(buildPackageWhatsAppMessage(route.tier, 'ar'))
    : buildSmhWhatsAppUrl(
        `أهلاً SMH، شفت معاينة تطبيق الطلب السريع باسم «${displayBrand}» (${specialties
          .map((s) => getDemoCategoryMeta(s).label.ar)
          .join(' + ')}) وحابب نعمل زيها لنشاطي.`
      );

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('انسخ النص يدوياً من المربع.');
    }
  };

  const openMobileCheckout = (tab: 'cart' | 'whatsapp' = 'cart') => {
    setMobileSheetTab(tab);
    setIsCheckoutOpen(true);
  };

  const openOrCloseLabel = isShopOpen
    ? orderType === 'pickup'
      ? `مفتوح · جاهز ${activeBranch.pickupMin}د`
      : `مفتوح · ${activeBranch.etaMin}د`
    : 'مغلق — طلب مسبق';

  const heroBannerMeta = appTab === 'offers' ? activeOfferMeta : getDemoCategoryMeta(activeMenuTab.heroKey);
  const specialtyLabels = specialties.map((k) => getDemoCategoryMeta(k).label.ar);
  const venueLabel = getVenueModeLabel(venueMode, 'ar');

  // Theme tokens
  const pageBg = isLight ? 'bg-[#F7F3EA] text-[#17202B]' : 'bg-[#020D1E] text-white';
  const surfaceBg = isLight ? 'bg-white border-[#E4DAC7]' : 'bg-[#071630] border-white/10';
  const subtleBg = isLight ? 'bg-[#EFE8DA] text-[#17202B]' : 'bg-[#041024] text-white';
  const mutedText = isLight ? 'text-[#5A6573]' : 'text-white/65';
  const dividerLine = isLight ? 'border-[#E4DAC7]' : 'border-white/10';
  const inputCls = isLight
    ? 'border-[#D7CCB8] bg-[#FBF8F1] text-[#17202B] placeholder-[#8C95A2] focus:border-[#B45309]'
    : 'border-white/15 bg-[#020D1E] text-white placeholder-white/35 focus:border-[#DBA434]';

  // Reusable Cart Content (used inside Desktop Sticky Side Panel + Mobile Checkout Sheet)
  const renderCartInner = (inModal = false) => (
    <div className="space-y-3.5">
      {cart.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center ${dividerLine}`}
        >
          <ShoppingBag className={`h-8 w-8 opacity-60 ${mutedText}`} aria-hidden="true" />
          <p className="mt-2.5 text-sm font-extrabold">السلة فاضية دلوقتي</p>
          <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
            أضف أي صنف من المنيو أو عرض من صفحة العروض عشان تشوف الإجمالي ورسالة واتساب جاهزة.
          </p>
          <button
            type="button"
            onClick={() => {
              if (inModal) setIsCheckoutOpen(false);
              switchAppTab('menu');
            }}
            className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg px-4 text-xs font-extrabold transition-transform hover:brightness-110"
            style={{ backgroundColor: accent, color: accentInk }}
          >
            تصفح المنيو الكامل
          </button>
        </div>
      ) : (
        <>
          <div className="max-h-[260px] space-y-2 overflow-y-auto pl-1">
            {cart.map((entry) => (
              <div
                key={entry.item.id}
                className={`flex items-center gap-2.5 rounded-xl border p-2 ${
                  isLight ? 'border-[#E6DEC9] bg-[#FBF8F1]' : 'border-white/10 bg-[#041024]'
                }`}
              >
                <img
                  src={entry.item.image}
                  alt={entry.item.name.ar}
                  className="h-11 w-11 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold">{entry.item.name.ar}</p>
                  <p className={`mt-0.5 text-[11px] tabular-nums ${mutedText}`}>
                    {formatDemoPrice(entry.item.price, 'ar')} × {entry.quantity} ={' '}
                    <strong style={{ color: accentText }}>
                      {formatDemoPrice(entry.item.price * entry.quantity, 'ar')}
                    </strong>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <div
                    className={`inline-flex items-center gap-0.5 rounded-lg border p-0.5 ${
                      isLight
                        ? 'border-[#D7CCB8] bg-white'
                        : 'border-white/15 bg-[#071630]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleQty(entry.item.id, -1)}
                      aria-label={`تقليل ${entry.item.name.ar}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <span className="min-w-[16px] text-center text-[11px] font-extrabold tabular-nums">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQty(entry.item.id, 1)}
                      aria-label={`زيادة ${entry.item.name.ar}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(entry.item.id)}
                    aria-label={`حذف ${entry.item.name.ar}`}
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-rose-400 hover:bg-rose-500/15"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Free Delivery Progress Bar */}
          <div
            data-testid={inModal ? 'modal-free-delivery-bar' : 'desktop-free-delivery-bar'}
            className={`rounded-xl border px-3 py-2.5 ${
              freeDelivery.unlocked
                ? 'border-emerald-500/45 bg-emerald-500/12'
                : isLight
                ? 'border-[#B45309]/35 bg-[#FEF3C7]/60'
                : 'border-[#DBA434]/35 bg-[#081C40]/85'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
              <span
                className={
                  freeDelivery.unlocked
                    ? isLight
                      ? 'text-emerald-800'
                      : 'text-emerald-300'
                    : isLight
                    ? 'text-[#92400E]'
                    : 'text-[#FCD978]'
                }
              >
                {freeDelivery.unlocked
                  ? '✓ وصلت للتوصيل المجاني (مثال)'
                  : `باقي ${formatDemoPrice(freeDelivery.remaining, 'ar')} للتوصيل المجاني`}
              </span>
              <span className={`tabular-nums text-[10px] ${mutedText}`}>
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
                  freeDelivery.unlocked ? 'bg-emerald-500' : ''
                }`}
                style={{
                  width: `${freeDelivery.progressPct}%`,
                  backgroundColor: freeDelivery.unlocked ? undefined : accent,
                }}
              />
            </div>
          </div>

          {/* Smart 1-Tap Upsells */}
          {upsellSuggestions.length > 0 && (
            <div className={`rounded-xl border border-dashed p-2 ${dividerLine}`}>
              <p className="mb-1.5 text-[10.5px] font-extrabold" style={{ color: accentText }}>
                {freeDelivery.unlocked
                  ? 'كمّل طلبك بإضافة سريعة'
                  : 'إضافات تقرّبك للتوصيل المجاني'}
              </p>
              <div className="space-y-1.5">
                {upsellSuggestions.slice(0, inModal ? 2 : 1).map((up) => (
                  <div
                    key={up.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border p-1.5 ${
                      isLight ? 'border-[#E6DEC9] bg-[#FBF8F1]' : 'border-white/10 bg-[#041024]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={up.image}
                        alt={up.name.ar}
                        className="h-8 w-8 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold">{up.name.ar}</p>
                        <p className="text-[10px] font-bold tabular-nums" style={{ color: accentText }}>
                          + {formatDemoPrice(up.price, 'ar')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddItem(up, up.name.ar)}
                      aria-label={`أضف ${up.name.ar}`}
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-[10px] font-extrabold transition-transform active:scale-95"
                      style={{ backgroundColor: accent, color: accentInk }}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>أضف</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Customer Details */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              maxLength={40}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="اسمك (اختياري)"
              className={`h-8.5 w-full rounded-lg border px-2.5 text-[11px] font-semibold outline-none ${inputCls}`}
            />
            <input
              type="text"
              maxLength={80}
              value={addressOrNote}
              onChange={(e) => setAddressOrNote(e.target.value)}
              placeholder={
                orderType === 'pickup'
                  ? 'ملاحظة للفرع'
                  : `المنطقة (مثال: ${activeBranch.label.ar})`
              }
              className={`h-8.5 w-full rounded-lg border px-2.5 text-[11px] font-semibold outline-none ${inputCls}`}
            />
          </div>

          {inModal && (
            <>
              {/* Summary Row */}
              <div className={`flex items-center justify-between border-t pt-3 ${dividerLine}`}>
                <div>
                  <p className={`text-[11px] font-semibold ${mutedText}`}>
                    الإجمالي ({cartCount} {cartCount === 1 ? 'صنف' : 'أصناف'}) · فرع{' '}
                    {activeBranch.label.ar}
                  </p>
                  <p className="text-xl font-black tabular-nums">
                    {formatDemoPrice(cartTotal, 'ar')}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                    isLight ? 'bg-black/5 text-[#5A6573]' : 'bg-white/10 text-white/75'
                  }`}
                >
                  {orderType === 'pickup' ? 'استلام فرع' : 'توصيل'}
                </span>
              </div>

              {/* Primary WhatsApp CTA */}
              <button
                type="button"
                data-testid="modal-to-whatsapp-btn"
                onClick={() => setMobileSheetTab('whatsapp')}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-black shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
                style={{ backgroundColor: '#1FA855', color: '#03170B' }}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>راجع رسالة واتساب</span>
              </button>
            </>
          )}
        </>
      )}
    </div>
  );

  return (
    <div
      dir="rtl"
      data-testid="campaign-landing-page"
      data-app-theme={appTheme}
      className={`min-h-screen font-[Cairo,system-ui,sans-serif] transition-colors duration-300 ${pageBg}`}
      style={
        {
          '--t-accent': accent,
        } as React.CSSProperties
      }
    >
      {/* Top SMH Navigation & Mode Switcher Bar (Always Dark Navy Brand Bar) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#020D1E]/95 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-white/20 px-2 text-xs font-semibold text-[#FCD978] transition-colors hover:border-[#DBA434] hover:bg-[#081C40] sm:px-2.5"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">العودة لموقع SMH</span>
              <span className="sm:hidden">رجوع</span>
            </button>

            <div
              role="group"
              aria-label="التبديل بين تطبيق الطلب السريع والموقع الكامل للبراند"
              className="inline-flex min-w-0 items-center rounded-md border border-white/15 bg-[#081C40] p-0.5 text-[11px] font-bold"
            >
              <span
                className="whitespace-nowrap rounded px-2 py-1 text-[#020D1E] sm:px-2.5"
                style={{ backgroundColor: accent, color: accentInk }}
              >
                <span className="hidden sm:inline">تطبيق الطلب السريع</span>
                <span className="sm:hidden">تطبيق الطلب</span>
              </span>
              <button
                type="button"
                data-testid="campaign-switch-to-full-btn"
                onClick={onSwitchToFull}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-white/80 transition-colors hover:text-white sm:px-2.5"
              >
                <LayoutGrid className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">الموقع الكامل للبراند</span>
                <span className="sm:hidden">الموقع</span>
              </button>
            </div>
          </div>

          <a
            href={agencyWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#DBA434] px-2.5 text-xs font-bold text-[#020D1E] transition-colors hover:bg-[#FCD978] sm:px-3"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">نفّذها لمطعمك</span>
            <span className="sm:hidden">نفّذها</span>
          </a>
        </div>
      </header>

      {/* Subtle Floating Toast (bottom-anchored so header & controls stay unobstructed) */}
      {toast && (
        <div
          role="status"
          data-testid="campaign-toast"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full border border-emerald-400/40 bg-[#052E23] px-4 py-1.5 text-xs font-bold text-emerald-100 shadow-xl lg:bottom-4 lg:left-6 lg:translate-x-0"
        >
          {toast}
        </div>
      )}

      {/* Brand Identity & Store Controls Strip (like the iPhone top bar) */}
      <div
        className={`border-b transition-colors ${
          isLight ? 'border-[#E4DAC7] bg-white' : 'border-white/10 bg-[#06152F]'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-3.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3">
          {/* Logo + Always-Visible Inline-Editable Brand Name & Logo Upload */}
          <div className="flex min-w-0 items-center gap-3">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoFileSelect}
              className="sr-only"
              data-testid="campaign-logo-input"
              aria-label="رفع أو تغيير لوجو مطعمك"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              title="اضغط لرفع أو تغيير لوجو مطعمك"
              data-testid="campaign-logo-trigger"
              className="group relative shrink-0 cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DBA434]"
            >
              {logoUrl ? (
                <BrandLogoMark
                  src={logoUrl}
                  alt={displayBrand}
                  surface={logoPalette?.logoSurface}
                  backdropMode={isLight ? 'light' : 'dark'}
                  size="header"
                  dataTestId="campaign-brand-logo"
                />
              ) : (
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black shadow-inner transition-transform group-hover:scale-105"
                  style={{ backgroundColor: accent, color: accentInk }}
                >
                  {displayBrand.trim().slice(0, 1)}
                </div>
              )}
            </button>

            <div className="min-w-0">
              {editingBrand ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    autoFocus
                    maxLength={48}
                    value={brandDraft}
                    onChange={(e) => setBrandDraft(e.target.value)}
                    onBlur={commitBrandEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitBrandEdit();
                      } else if (e.key === 'Escape') {
                        setBrandDraft(brandName);
                        setEditingBrand(false);
                      }
                    }}
                    data-testid="campaign-inline-brand-input"
                    aria-label="تعديل اسم مطعمك"
                    className={`h-8 w-44 max-w-full rounded-lg border px-2.5 text-sm font-extrabold outline-none sm:w-56 ${inputCls}`}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitBrandEdit();
                    }}
                    aria-label="حفظ الاسم"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBrandDraft(brandName);
                    setEditingBrand(true);
                  }}
                  data-testid="campaign-brand-name"
                  title="اضغط لتعديل اسم مطعمك فوراً"
                  className="group flex max-w-full cursor-pointer items-center gap-1.5 text-right"
                >
                  <span className="truncate text-base font-extrabold group-hover:opacity-80">
                    {displayBrand}
                  </span>
                  <Pencil
                    className={`h-3 w-3 shrink-0 opacity-50 transition-opacity group-hover:opacity-100 ${mutedText}`}
                    aria-hidden="true"
                  />
                </button>
              )}
              <p className={`truncate text-[11px] ${mutedText}`}>
                الإسكندرية · {specialtyLabels.join(' · ')} · معاينة تجريبية
              </p>
            </div>
          </div>

          {/* Store Controls: Delivery/Pickup + Branch + Open/Closed + Light/Dark */}
          <div className="flex flex-wrap items-center gap-2">
            <div className={`inline-flex rounded-lg border p-0.5 text-xs font-bold ${dividerLine} ${subtleBg}`}>
              <button
                type="button"
                data-testid="campaign-delivery-btn"
                onClick={() => handleOrderTypeChange('delivery')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                  orderType === 'delivery' ? '' : `${mutedText} hover:opacity-100`
                }`}
                style={
                  orderType === 'delivery'
                    ? { backgroundColor: accent, color: accentInk }
                    : undefined
                }
              >
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>توصيل</span>
              </button>
              <button
                type="button"
                data-testid="campaign-pickup-btn"
                onClick={() => handleOrderTypeChange('pickup')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                  orderType === 'pickup' ? '' : `${mutedText} hover:opacity-100`
                }`}
                style={
                  orderType === 'pickup'
                    ? { backgroundColor: accent, color: accentInk }
                    : undefined
                }
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                <span>استلام</span>
              </button>
            </div>

            <div className="relative inline-flex items-center">
              <MapPin
                className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 ${mutedText}`}
                aria-hidden="true"
              />
              <select
                aria-label="اختار فرع الإسكندرية"
                data-testid="campaign-branch-select"
                value={branchId}
                onChange={(e) => handleBranchChange(e.target.value)}
                className={`h-8 cursor-pointer appearance-none rounded-lg border pr-8 pl-8 text-xs font-bold outline-none transition-colors ${dividerLine} ${subtleBg}`}
              >
                {DEMO_BRANCHES.map((branch) => (
                  <option
                    key={branch.id}
                    value={branch.id}
                    className={isLight ? 'bg-white text-[#17202B]' : 'bg-[#020D1E] text-white'}
                  >
                    فرع {branch.label.ar}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${mutedText}`}
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              data-testid="campaign-open-toggle"
              onClick={() => setIsShopOpen((v) => !v)}
              title="جرّب شكل التطبيق لو المطعم قافل"
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                isShopOpen
                  ? isLight
                    ? 'border-emerald-600/35 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : isLight
                  ? 'border-amber-600/40 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${isShopOpen ? 'bg-emerald-500' : 'bg-amber-500'}`}
                aria-hidden="true"
              />
              <span>{openOrCloseLabel}</span>
            </button>

            <button
              type="button"
              data-testid="campaign-change-logo-btn"
              onClick={() => logoInputRef.current?.click()}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${dividerLine} ${subtleBg} hover:border-[#DBA434]`}
            >
              <ImagePlus className="h-3.5 w-3.5 shrink-0" style={{ color: accentText }} aria-hidden="true" />
              <span>{logoUrl ? 'تغيير اللوجو' : 'غيّر اللوجو'}</span>
            </button>

            <button
              type="button"
              data-testid="app-theme-toggle"
              onClick={handleToggleAppTheme}
              aria-label={isLight ? 'تبديل للوضع الداكن' : 'تبديل للوضع الفاتح'}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${dividerLine} ${subtleBg}`}
            >
              {isLight ? (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>داكن</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فاتح</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main App Container */}
      <main className="mx-auto max-w-6xl px-3.5 pb-28 pt-3 sm:px-4 sm:pt-4 lg:pb-14">
        {/* Compact Vivid App Banner (mirrors the iPhone header card, extra slim on mobile Offers so the offer photo shows immediately!) */}
        <section className="relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-[#020D1E] text-white shadow-xl sm:mb-3.5">
          <div
            className={`relative w-full sm:h-36 ${
              appTab === 'offers' ? 'h-[82px]' : 'h-[112px]'
            }`}
          >
            <img
              key={heroBannerMeta.heroImage}
              src={heroBannerMeta.heroImage}
              alt={heroBannerMeta.label.ar}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#020D1E]/95 via-[#020D1E]/65 to-[#020D1E]/25" />

            <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold text-[#FCD978] backdrop-blur-sm sm:px-3 sm:py-1 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  تطبيق طلب تجريبي · {venueLabel}
                </span>
                <span className="hidden rounded-lg bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white/80 backdrop-blur-sm sm:inline-block">
                  أسعار وصور للعرض فقط
                </span>
              </div>

              <div className="max-w-2xl">
                <h1 className="truncate text-[15px] font-black leading-tight sm:text-2xl">
                  {appTab === 'menu'
                    ? `${displayBrand} — اطلب من المنيو الكامل بسهولة`
                    : `${displayBrand} — عروض ${activeOfferMeta.label.ar} النهاردة`}
                </h1>
                <p className="mt-1 hidden text-xs text-white/80 sm:block">
                  {isMulti
                    ? `يضم كل أقسامك (${specialtyLabels.join(' · ')}) مع بحث فوري وسلة وطلب واتساب منظّم.`
                    : heroBannerMeta.tagline.ar}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* THE TWO SIGNATURE SISTER TABS: المنيو الكامل | صفحة العروض */}
        <div
          role="tablist"
          aria-label="أقسام التطبيق: المنيو الكامل أو صفحة العروض"
          className={`mb-3 grid grid-cols-2 gap-1 rounded-2xl border p-1 shadow-sm sm:mb-3.5 sm:max-w-md sm:gap-1.5 sm:p-1.5 ${surfaceBg}`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={appTab === 'menu'}
            data-testid="app-tab-menu"
            onClick={() => switchAppTab('menu')}
            className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-all sm:h-10 sm:gap-2 sm:text-sm ${
              appTab === 'menu' ? 'shadow-md' : `${mutedText} hover:opacity-100`
            }`}
            style={
              appTab === 'menu'
                ? { backgroundColor: accent, color: accentInk }
                : undefined
            }
          >
            <UtensilsCrossed className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>المنيو الكامل</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={appTab === 'offers'}
            data-testid="app-tab-offers"
            onClick={() => switchAppTab('offers')}
            className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-all sm:h-10 sm:gap-2 sm:text-sm ${
              appTab === 'offers' ? 'shadow-md' : `${mutedText} hover:opacity-100`
            }`}
            style={
              appTab === 'offers'
                ? { backgroundColor: accent, color: accentInk }
                : undefined
            }
          >
            <Megaphone className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>صفحة العروض</span>
          </button>
        </div>

        {/* Honest Delivery Range & Free Delivery Summary Strip */}
        <div
          data-testid="campaign-delivery-summary-bar"
          className={`mb-3 flex flex-wrap items-center justify-between gap-1.5 rounded-xl border px-3 py-1.5 text-[10.5px] font-bold sm:mb-3.5 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[11.5px] ${surfaceBg}`}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 shrink-0" style={{ color: accentText }} aria-hidden="true" />
              <span>
                التوصيل: <strong className="tabular-nums">{deliveryRange.min}–{deliveryRange.max} ج.م</strong>
              </span>
            </span>
            <span className={mutedText}>·</span>
            <span className={mutedText}>
              {activeBranch.label.ar}:{' '}
              <strong className={isLight ? 'text-[#0F172A]' : 'text-white'}>
                {orderType === 'pickup'
                  ? `استلام مجاني (${activeBranch.pickupMin} د)`
                  : `${activeBranch.deliveryFee} ج.م (${activeBranch.etaMin} د)`}
              </strong>
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
              isLight
                ? 'border-emerald-700/25 bg-emerald-50 text-emerald-800'
                : 'border-emerald-400/30 bg-emerald-500/12 text-emerald-300'
            }`}
          >
            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              توصيل مجاني فوق {DEMO_FREE_DELIVERY_THRESHOLD} ج.م (مثال)
            </span>
          </span>
        </div>

        {/* Closed / Pre-order notice banner */}
        {!isShopOpen && (
          <div
            className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
              isLight
                ? 'border-amber-600/35 bg-amber-50 text-amber-950'
                : 'border-amber-400/35 bg-amber-500/10 text-amber-100'
            }`}
          >
            <p className="font-semibold">
              أنت بتجرّب دلوقتي وضع «المطعم مغلق». العميل لسه يقدر يجهّز طلبه كـ{' '}
              <strong>طلب مسبق</strong> بدل ما يضيع من الإعلان.
            </p>
            <button
              type="button"
              onClick={() => setIsShopOpen(true)}
              className="shrink-0 cursor-pointer rounded-md border border-amber-500/45 px-2.5 py-1 text-[11px] font-bold hover:bg-amber-400/15"
            >
              رجّع مفتوح
            </button>
          </div>
        )}

        {/* Hybrid 2-Column Workspace: Main (Menu/Offers) + Sticky Side Cart on Desktop */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* MAIN COLUMN */}
          <div className="min-w-0 lg:col-span-8">
            {/* ===== TAB 1: المنيو الكامل (Search + Category Chips + Food Cards) ===== */}
            {appTab === 'menu' && (
              <div data-testid="app-menu-view" className="space-y-4">
                {/* Search & Category Chips Bar */}
                <div className={`rounded-2xl border p-3.5 sm:p-4 ${surfaceBg}`}>
                  <div className="relative">
                    <Search
                      className={`pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 ${mutedText}`}
                      aria-hidden="true"
                    />
                    <label htmlFor="smh-app-search" className="sr-only">
                      ابحث في المنيو
                    </label>
                    <input
                      id="smh-app-search"
                      type="text"
                      inputMode="search"
                      enterKeyHint="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="app-menu-search"
                      placeholder={
                        isMulti || venueMode === 'both'
                          ? `ابحث في كل أقسام ${displayBrand} (${specialtyLabels.join('، ')})...`
                          : 'ابحث عن صنف أو وجبة في المنيو...'
                      }
                      className={`h-11 w-full rounded-xl border pr-10 pl-10 text-sm font-semibold outline-none transition-colors ${inputCls}`}
                    />
                    {isSearching && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="مسح البحث"
                        className={`absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer rounded-md p-1 hover:bg-black/10 ${mutedText}`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {isSearching ? (
                    <p
                      className="mt-2.5 text-xs font-extrabold"
                      style={{ color: accentText }}
                      data-testid="app-search-count"
                    >
                      نتائج البحث: {visibleItems.length} {visibleItems.length === 1 ? 'صنف' : 'أصناف'}
                    </p>
                  ) : (
                    <div
                      className="mt-3 flex flex-wrap items-center gap-2"
                      data-testid="app-menu-subtabs"
                    >
                      {menuTabs.map((tab) => {
                        const selected = activeMenuTab.id === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveMenuTabId(tab.id)}
                            aria-pressed={selected}
                            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                              selected
                                ? 'border-transparent shadow-sm'
                                : `${dividerLine} ${subtleBg} opacity-80 hover:opacity-100`
                            }`}
                            style={
                              selected ? { backgroundColor: accent, color: accentInk } : undefined
                            }
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Dish Cards Grid */}
                {visibleItems.length === 0 ? (
                  <div className={`rounded-2xl border p-10 text-center ${surfaceBg}`}>
                    <Search className={`mx-auto h-9 w-9 opacity-50 ${mutedText}`} aria-hidden="true" />
                    <p className="mt-3 text-base font-black">مفيش صنف بالاسم ده</p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      جرّب كلمة تانية أو امسح البحث عشان تشوف كل أصناف المنيو.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg px-5 text-xs font-extrabold"
                      style={{ backgroundColor: accent, color: accentInk }}
                    >
                      مسح البحث
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {visibleItems.map((item) => {
                      const qty = getQtyInCart(item.id);
                      const isSoldOut = item.id === soldOutItemId;
                      return (
                        <article
                          key={item.id}
                          data-testid={isSoldOut ? 'app-sold-out-item' : 'app-menu-item'}
                          className={`group flex gap-3 rounded-2xl border p-3 transition-all ${surfaceBg} ${
                            isSoldOut ? 'opacity-65' : 'hover:shadow-md'
                          }`}
                        >
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#081C40] sm:h-28 sm:w-28">
                            <img
                              src={item.image}
                              alt={item.name.ar}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-1.5">
                                <h2 className="truncate text-sm font-extrabold">{item.name.ar}</h2>
                                {isSoldOut ? (
                                  <span
                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                                      isLight
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-rose-500/20 text-rose-300'
                                    }`}
                                  >
                                    خلصان
                                  </span>
                                ) : item.tag ? (
                                  <span
                                    className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                                    style={{ backgroundColor: accentPillBg, color: accentText }}
                                  >
                                    {item.tag.ar}
                                  </span>
                                ) : null}
                              </div>
                              <p className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${mutedText}`}>
                                {item.desc.ar}
                              </p>
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span
                                className="text-sm font-black tabular-nums"
                                style={{ color: isSoldOut ? undefined : accentText }}
                              >
                                {formatDemoPrice(item.price, 'ar')}
                              </span>

                              {isSoldOut ? (
                                <span className={`rounded-lg border px-2 py-1 text-[10px] font-bold ${dividerLine} ${mutedText}`}>
                                  غير متاح
                                </span>
                              ) : qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleAddItem(item)}
                                  aria-label={`أضف ${item.name.ar} للسلة`}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs font-extrabold transition-transform hover:brightness-110 active:scale-95"
                                  style={{ backgroundColor: accent, color: accentInk }}
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>أضف</span>
                                </button>
                              ) : (
                                <div
                                  className={`inline-flex items-center gap-1 rounded-lg border p-0.5 ${dividerLine} ${subtleBg}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleQty(item.id, -1)}
                                    aria-label={`تقليل ${item.name.ar}`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                  >
                                    <Minus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-[18px] text-center text-xs font-extrabold tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleQty(item.id, 1)}
                                    aria-label={`زيادة ${item.name.ar}`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-black/10"
                                  >
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Subtle cross-link encouraging owners to check the focused Offers tab */}
                <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed p-4 ${dividerLine}`}>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold">عامل إعلان على فيسبوك؟</p>
                    <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                      جرّب تبويب «صفحة العروض» جنب المنيو — عرض واحد مركّز يزوّد التحويل من الإعلانات.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchAppTab('offers')}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-extrabold transition-transform hover:brightness-110"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>شوف صفحة العروض</span>
                  </button>
                </div>
              </div>
            )}

            {/* ===== TAB 2: صفحة العروض (Focused Ad Campaign Bundle View) ===== */}
            {appTab === 'offers' && (
              <div data-testid="app-offers-view" className="space-y-5">
                {specialties.length > 1 && (
                  <div className="space-y-2" data-testid="campaign-specialty-tabs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold ${mutedText}`}>
                        اختار العرض اللي عايز تشوفه:
                      </span>
                      {specialties.map((specKey) => {
                        const meta = getDemoCategoryMeta(specKey);
                        const isSelected = specKey === activeOfferKey;
                        return (
                          <button
                            key={specKey}
                            type="button"
                            onClick={() => {
                              setActiveOfferKey(specKey);
                              setActiveOfferIdx(0);
                            }}
                            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                              isSelected
                                ? 'border-transparent shadow-sm'
                                : `${dividerLine} ${subtleBg} opacity-80 hover:opacity-100`
                            }`}
                            style={
                              isSelected ? { backgroundColor: accent, color: accentInk } : undefined
                            }
                          >
                            عرض {meta.label.ar}
                          </button>
                        );
                      })}
                    </div>
                    <p className={`text-[11px] ${mutedText}`}>
                      اخترت {specialties.length} تخصصات: في <strong>صفحة العروض</strong> كل تخصص ليه عرضه المستقل عشان العميل ما يتشتتش، وفي <strong>المنيو الكامل</strong> بتلاقيهم كلهم مع بعض مع البحث والأقسام.
                    </p>
                  </div>
                )}

                {/* Swappable Offer Variants (Works for BOTH single and multiple specialties!) */}
                {offersList.length > 1 && (
                  <div
                    className={`flex flex-nowrap items-center justify-between gap-2 overflow-x-auto rounded-xl border px-2.5 py-2 sm:flex-wrap ${surfaceBg}`}
                    data-testid="offer-variant-tabs"
                  >
                    <span className={`shrink-0 text-[11px] font-bold sm:px-1 sm:text-[11.5px] ${mutedText}`}>
                      <span className="sm:hidden">بدّل العرض:</span>
                      <span className="hidden sm:inline">
                        جرّب تبدّل العرض بضغطة ({activeOfferMeta.label.ar}):
                      </span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {offersList.map((variant, idx) => {
                        const isActive = idx === safeOfferIdx;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => {
                              setActiveOfferIdx(idx);
                              showToast(`✓ ${variant.shortLabel.ar} — ${variant.offerPrice} ج.م`);
                            }}
                            aria-pressed={isActive}
                            className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition-all active:scale-95 sm:px-3 sm:py-1.5 sm:text-xs ${
                              isActive
                                ? 'border-transparent shadow-sm'
                                : `${dividerLine} ${subtleBg} opacity-85 hover:opacity-100`
                            }`}
                            style={
                              isActive ? { backgroundColor: accent, color: accentInk } : undefined
                            }
                          >
                            {variant.shortLabel.ar}
                            <span className="mr-1.5 opacity-80 tabular-nums">
                              {variant.offerPrice} ج
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {offer && (
                  <>
                    {/* Hero Offer Card */}
                    <section className={`overflow-hidden rounded-2xl border shadow-lg ${surfaceBg}`}>
                      <div className="grid grid-cols-1 md:grid-cols-12">
                        <div className="group relative min-h-[240px] overflow-hidden md:col-span-6">
                          <img
                            src={offer.bundleItem.image}
                            alt={offer.bundleItem.name.ar}
                            loading="eager"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/25" />

                          <div className="absolute top-3 right-3 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                              <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                              إعلان · عرض النهاردة
                            </span>
                            <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black text-white shadow">
                              وفّر {offer.savings} ج.م
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-6">
                          <div>
                            <div
                              className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                                isLight
                                  ? 'border-amber-700/25 bg-amber-50 text-amber-900'
                                  : 'border-white/15 bg-white/5 text-[#FCD978]'
                              }`}
                            >
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="tabular-nums">{countdown.label}</span>
                            </div>

                            <h2 className="text-xl font-black leading-snug sm:text-2xl">
                              {offer.headline.ar}
                            </h2>
                            <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>
                              وجبة جاهزة تُحضَّر طازجة وقت طلبك — أضفها للسلة بضغطة واحدة وأكّد طلبك عبر واتساب مع خصم العرض تلقائياً.
                            </p>
                          </div>

                          <div className={`mt-5 rounded-xl border p-3.5 ${dividerLine} ${subtleBg}`}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="flex items-baseline gap-2">
                                <span
                                  className="text-3xl font-black tabular-nums"
                                  style={{ color: accentText }}
                                >
                                  {offer.offerPrice}
                                  <span className={`mr-1 text-sm font-bold ${mutedText}`}>ج.م</span>
                                </span>
                                <span className={`text-sm font-bold line-through tabular-nums opacity-60 ${mutedText}`}>
                                  {offer.originalPrice} ج.م
                                </span>
                              </div>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                  isLight
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-emerald-500/15 text-emerald-300'
                                }`}
                              >
                                توفير {offer.savings} ج.م
                              </span>
                            </div>

                            <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                              {bundleQty === 0 ? (
                                <button
                                  type="button"
                                  data-testid="campaign-add-bundle-btn"
                                  onClick={() => handleAddItem(offer.bundleItem, offer.bundleItem.name.ar)}
                                  className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-black shadow-md transition-transform hover:brightness-110 active:scale-[0.98]"
                                  style={{ backgroundColor: accent, color: accentInk }}
                                >
                                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                  <span>
                                    {isShopOpen ? 'أضف العرض للطلب' : 'احجز العرض (طلب مسبق)'}
                                  </span>
                                </button>
                              ) : (
                                <div className={`flex h-11 flex-1 items-center justify-between rounded-xl border px-2 ${dividerLine}`}>
                                  <button
                                    type="button"
                                    aria-label="زيادة الكمية"
                                    onClick={() => handleQty(offer.bundleItem.id, 1)}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                                    style={{ backgroundColor: accent, color: accentInk }}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                  <span className="text-xs font-black tabular-nums">
                                    {bundleQty} في طلبك
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="تقليل الكمية"
                                    onClick={() => handleQty(offer.bundleItem.id, -1)}
                                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg ${
                                      isLight ? 'bg-black/10 text-[#17202B]' : 'bg-white/10 text-white'
                                    }`}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => switchAppTab('menu')}
                                className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-colors ${dividerLine} hover:border-[#DBA434]`}
                              >
                                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>المنيو والبحث</span>
                              </button>
                            </div>

                            <div className={`mt-2.5 flex items-center justify-between border-t pt-2 text-[10px] ${dividerLine} ${mutedText}`}>
                              <span className="inline-flex items-center gap-1 font-bold">
                                <Tag className="h-3 w-3" style={{ color: accentText }} aria-hidden="true" />
                                كود الإعلان يتسجّل في واتساب
                              </span>
                              <span className="font-mono" dir="ltr">
                                {offer.sourceCode}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* What's Inside the Offer */}
                    <section>
                      <div className="mb-3 flex items-end justify-between gap-2">
                        <div>
                          <h3 className="text-base font-black">اللي جوه العرض</h3>
                          <p className={`text-xs ${mutedText}`}>
                            كل مكوّن واضح بالصورة والكمية عشان العميل يقرر في ثواني.
                          </p>
                        </div>
                        <span className={`rounded-md border px-2.5 py-1 text-[11px] font-bold ${dividerLine} ${mutedText}`}>
                          {offer.contents.length} أصناف
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {offer.contents.map((item, idx) => (
                          <div
                            key={`${item.label.ar}-${idx}`}
                            className={`flex items-center gap-3 rounded-xl border p-3 ${surfaceBg}`}
                          >
                            <img
                              src={item.image}
                              alt={item.label.ar}
                              loading="lazy"
                              className="h-14 w-14 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold">{item.label.ar}</p>
                              <span
                                className="mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold"
                                style={{ backgroundColor: accentPillBg, color: accentText }}
                              >
                                {item.qtyLabel.ar}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* All Selected Specialties Offers & Menu Starting Prices */}
                    {specialties.length > 1 && allSpecialtyOffers.length > 1 && (
                      <section data-testid="campaign-all-offers-grid">
                        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                          <div>
                            <h3 className="text-base font-black">عروض كل أقسامك المختارة</h3>
                            <p className={`text-xs ${mutedText}`}>
                              كل قسم ليه عرضه المستقل وسعر بداية المنيو بتاعه — عشان تقارن بين العرض والمنيو الكامل بسهولة.
                            </p>
                          </div>
                          <span className={`rounded-md border px-2.5 py-1 text-[11px] font-bold ${dividerLine} ${mutedText}`}>
                            {allSpecialtyOffers.length} أقسام
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {allSpecialtyOffers.map(({ key: sKey, meta: sMeta, minPrice, offer: sOffer }) => {
                            if (!sOffer) return null;
                            const isCurrent = sKey === activeOfferKey;
                            const sQty = cart.find((e) => e.item.id === sOffer.bundleItem.id)?.quantity || 0;
                            return (
                              <div
                                key={sKey}
                                className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition-all ${surfaceBg}`}
                                style={isCurrent ? { borderColor: accent } : undefined}
                              >
                                <div className="flex items-start gap-3">
                                  <img
                                    src={sOffer.bundleItem.image}
                                    alt={sMeta.label.ar}
                                    loading="lazy"
                                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className="rounded px-1.5 py-0.5 text-[10px] font-extrabold"
                                        style={{ backgroundColor: accentPillBg, color: accentText }}
                                      >
                                        قسم {sMeta.label.ar}
                                      </span>
                                      <span
                                        className={`text-[10px] font-bold tabular-nums ${
                                          isLight ? 'text-emerald-800' : 'text-emerald-300'
                                        }`}
                                      >
                                        وفّر {sOffer.savings} ج.م
                                      </span>
                                    </div>
                                    <p className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug">
                                      {sOffer.headline.ar}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-baseline gap-2 text-[11px]">
                                      <span className="font-black tabular-nums" style={{ color: accentText }}>
                                        العرض: {sOffer.offerPrice} ج.م
                                      </span>
                                      <span className={`line-through tabular-nums opacity-65 ${mutedText}`}>
                                        {sOffer.originalPrice} ج.م
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className={`flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 ${dividerLine}`}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuTabId(`cat-${sKey}`);
                                      switchAppTab('menu');
                                    }}
                                    className={`cursor-pointer text-[11px] font-bold underline underline-offset-4 ${mutedText} hover:opacity-100`}
                                  >
                                    المنيو يبدأ من {minPrice} ج.م
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleAddItem(sOffer.bundleItem, sOffer.bundleItem.name.ar)}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-[11px] font-extrabold transition-transform hover:brightness-110 active:scale-95"
                                    style={{ backgroundColor: accent, color: accentInk }}
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{sQty > 0 ? `ضيف تاني (${sQty})` : 'أضف العرض'}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* 3 Focused Upsells */}
                    {offer.upsells.length > 0 && (
                      <section>
                        <div className="mb-3">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold" style={{ color: accentText }}>
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>رفع متوسط الطلب بتركيز</span>
                          </div>
                          <h3 className="mt-0.5 text-base font-black">
                            ناس بتطلب معاها (3 أصناف بس)
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {offer.upsells.map((up) => {
                            const qty = getQtyInCart(up.id);
                            return (
                              <div
                                key={up.id}
                                className={`flex items-center justify-between gap-2.5 rounded-xl border p-3 ${surfaceBg}`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <img
                                    src={up.image}
                                    alt={up.name.ar}
                                    loading="lazy"
                                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-extrabold">{up.name.ar}</p>
                                    <p className="mt-0.5 text-xs font-bold tabular-nums" style={{ color: accentText }}>
                                      + {formatDemoPrice(up.price, 'ar')}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  aria-label={`إضافة ${up.name.ar}`}
                                  onClick={() => handleAddItem(up, up.name.ar)}
                                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg font-black transition-transform active:scale-90"
                                  style={{
                                    backgroundColor: qty > 0 ? '#10B981' : accent,
                                    color: qty > 0 ? '#052E23' : accentInk,
                                  }}
                                >
                                  {qty > 0 ? <span className="text-xs tabular-nums">{qty}</span> : <Plus className="h-4 w-4" />}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Calm Owner Comparison Strip */}
            <section className={`mt-6 rounded-2xl border p-4 sm:p-5 ${surfaceBg}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-black">
                    عايز تشوف شكل «الموقع الكامل للبراند»؟
                  </h3>
                  <p className={`mt-0.5 text-xs leading-relaxed ${mutedText}`}>
                    تطبيق الطلب السريع بيركّز على البيع الفوري (منيو بالبحث + عروض + سلة + واتساب). والموقع الكامل بيضم واجهة البراند الكاملة، الأكثر طلباً، الأسئلة الشائعة، وكود QR للطاولات.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSwitchToFull}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#DBA434]/55 px-4 text-xs font-extrabold transition-colors hover:bg-[#DBA434]/15"
                  style={{ color: isLight ? '#92400E' : '#FCD978' }}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>عاين الموقع الكامل</span>
                </button>
              </div>
            </section>
          </div>

          {/* STICKY DESKTOP SIDE CART PANEL (Header & WhatsApp CTA always pinned above the fold!) */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div
              data-testid="desktop-side-cart"
              className={`sticky top-16 flex max-h-[calc(100vh-4.75rem)] flex-col overflow-hidden rounded-2xl border p-3.5 shadow-lg ${surfaceBg}`}
            >
              <div className={`mb-2.5 flex shrink-0 items-center justify-between border-b pb-2.5 ${dividerLine}`}>
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4" style={{ color: accentText }} aria-hidden="true" />
                  <h2 className="text-sm font-black">سلة الطلب ({cartCount})</h2>
                </div>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold hover:text-rose-400 ${mutedText}`}
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>تفريغ</span>
                  </button>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pl-0.5">
                {renderCartInner(false)}
              </div>

              {cart.length > 0 && (
                <div className={`mt-2.5 shrink-0 space-y-2.5 border-t pt-2.5 ${dividerLine}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-[11px] font-semibold ${mutedText}`}>
                        الإجمالي ({cartCount} {cartCount === 1 ? 'صنف' : 'أصناف'}) · فرع{' '}
                        {activeBranch.label.ar}
                      </p>
                      <p className="text-xl font-black tabular-nums leading-tight">
                        {formatDemoPrice(cartTotal, 'ar')}
                      </p>
                    </div>
                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                        isLight ? 'bg-black/5 text-[#5A6573]' : 'bg-white/10 text-white/75'
                      }`}
                    >
                      {orderType === 'pickup' ? 'استلام فرع' : 'توصيل'}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="desktop-review-order-btn"
                    onClick={() => openMobileCheckout('whatsapp')}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-black shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
                    style={{ backgroundColor: '#1FA855', color: '#03170B' }}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>راجع رسالة واتساب</span>
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Honest Demo Footer */}
      <footer
        className={`border-t px-4 py-6 text-center text-[11px] ${dividerLine} ${mutedText} ${
          isLight ? 'bg-[#EFE8DA]' : 'bg-[#010915]'
        }`}
      >
        نموذج معاينة تجريبي من SMH Digital Solutions · جميع الأسعار والصور والأصناف للعرض فقط ولا تمثل مخزوناً أو عرضاً فعلياً.
      </footer>

      {/* Mobile Sticky Bottom Cart Bar */}
      <div
        className={`fixed right-0 bottom-0 left-0 z-40 border-t p-3 backdrop-blur-md lg:hidden ${
          isLight
            ? 'border-[#E4DAC7] bg-white/95 text-[#17202B]'
            : 'border-white/15 bg-[#020D1E]/95 text-white'
        }`}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={`truncate text-[11px] font-semibold ${mutedText}`}>
              {cartCount} {cartCount === 1 ? 'صنف' : 'أصناف'} · فرع {activeBranch.label.ar} ·{' '}
              {orderType === 'pickup' ? 'استلام' : 'توصيل'}
            </p>
            <p className="text-base font-black tabular-nums">
              {formatDemoPrice(cartTotal, 'ar')}
            </p>
          </div>
          <button
            type="button"
            data-testid="campaign-review-order-btn"
            onClick={() => openMobileCheckout('cart')}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-black shadow-lg transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: cartCount > 0 ? '#1FA855' : accent,
              color: cartCount > 0 ? '#03170B' : accentInk,
            }}
          >
            {cartCount > 0 ? (
              <>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>السلة وواتساب ({cartCount})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>السلة (0)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Checkout & Live WhatsApp Order Preview Modal (2-tab on mobile, direct WhatsApp on desktop) */}
      {isCheckoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="السلة ومراجعة رسالة طلب واتساب"
        >
          <div
            data-testid="campaign-whatsapp-modal"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-white/15 bg-[#071630] p-5 text-white shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-black">
                  {mobileSheetTab === 'cart'
                    ? `سلة الطلب (${cartCount})`
                    : 'دي الرسالة اللي هتوصلك على واتساب'}
                </h2>
                <p className="text-[11px] text-white/60">
                  {mobileSheetTab === 'cart'
                    ? 'راجع أصنافك وأضف بياناتك الاختيارية قبل ما تجهّز الرسالة.'
                    : 'مرتّبة وجاهزة بالتفاصيل — مفيش طلب حقيقي بيتبعت في المعاينة.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Step Switcher */}
            <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#020D1E] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMobileSheetTab('cart')}
                className={`h-8 cursor-pointer rounded-lg transition-colors ${
                  mobileSheetTab === 'cart'
                    ? 'bg-[#0B234A] text-white'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                ١. السلة والبيانات ({cartCount})
              </button>
              <button
                type="button"
                onClick={() => setMobileSheetTab('whatsapp')}
                className={`h-8 cursor-pointer rounded-lg transition-colors ${
                  mobileSheetTab === 'whatsapp'
                    ? 'bg-[#1FA855] text-[#03170B]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                ٢. رسالة واتساب
              </button>
            </div>

            {mobileSheetTab === 'cart' ? (
              <div className="mt-4">{renderCartInner(true)}</div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-bold text-white/75">
                      اسم العميل (اختياري)
                    </span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: أحمد"
                      className="h-9 w-full rounded-lg border border-white/15 bg-[#020D1E] px-3 text-xs text-white placeholder-white/35 outline-none focus:border-[#DBA434]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-bold text-white/75">
                      {orderType === 'pickup' ? 'ملاحظة للفرع (اختياري)' : 'المنطقة / ملاحظة (اختياري)'}
                    </span>
                    <input
                      type="text"
                      value={addressOrNote}
                      onChange={(e) => setAddressOrNote(e.target.value)}
                      placeholder={
                        orderType === 'pickup' ? 'مثال: هستلم الساعة 9' : `مثال: ${activeBranch.label.ar}`
                      }
                      className="h-9 w-full rounded-lg border border-white/15 bg-[#020D1E] px-3 text-xs text-white placeholder-white/35 outline-none focus:border-[#DBA434]"
                    />
                  </label>
                </div>

                {/* Formatted WhatsApp Message Preview */}
                <div
                  dir="rtl"
                  data-testid="campaign-whatsapp-preview-text"
                  className="mt-4 space-y-1 rounded-xl border border-emerald-500/35 bg-[#06241B] p-4 text-right text-xs leading-relaxed text-emerald-50"
                >
                  {whatsappPreview.split('\n').map((line, i) =>
                    line.trim() === '' ? (
                      <div key={i} className="h-1.5" aria-hidden="true" />
                    ) : /^-{5,}$/.test(line.trim()) ? (
                      <hr key={i} className="my-1.5 border-emerald-400/25" />
                    ) : (
                      <p key={i} className="break-words text-right">
                        {line}
                      </p>
                    )
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2 pb-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCopyPreview}
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20 sm:flex-1"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'تم النسخ!' : 'انسخ نص الرسالة'}</span>
                  </button>
                  <a
                    href={agencyWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-black transition-transform hover:brightness-110 sm:flex-1"
                    style={{ backgroundColor: '#DBA434', color: '#020D1E' }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>اطلب تنفيذ التطبيق لنشاطك</span>
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
