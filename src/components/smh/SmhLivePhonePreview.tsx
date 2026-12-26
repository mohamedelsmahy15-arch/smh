import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  Bike,
  Check,
  CheckCheck,
  Copy,
  ImagePlus,
  MessageCircle,
  MessageSquareText,
  Minus,
  Moon,
  Plus,
  ShoppingBag,
  SignalHigh,
  Store,
  Sun,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import {
  getBrandMonogram,
  getDemoCategoryMeta,
  getDemoItemsForCategory,
  getDemoItemsForSubTab,
  getVenueModeLabel,
  type DemoMenuItem,
  type DemoSubTabKey,
  type HeroDemoCategoryKey,
  type VenueMode,
} from '../../data/smhDemoMenuData';
import {
  addItemToDemoCart,
  buildAgencyInquiryFromDemo,
  buildDemoWhatsAppOrderPreview,
  clearDemoCart,
  formatDemoPrice,
  getDemoCartCount,
  getDemoCartTotal,
  removeDemoCartItem,
  updateDemoCartQuantity,
  type DemoCartEntry,
  type DemoOrderType,
} from '../../utils/smhDemoCart';
import { buildSmhWhatsAppUrl, type SmhLang } from '../../utils/smhSite';

interface SmhLivePhonePreviewProps {
  lang: SmhLang;
  venueMode: VenueMode;
  category: HeroDemoCategoryKey;
  brandName: string;
  logoUrl?: string | null;
  onUploadLogoClick?: () => void;
}

type PhoneTab = 'menu' | 'cart' | 'message';

export function SmhLivePhonePreview({
  lang,
  venueMode,
  category,
  brandName,
  logoUrl,
  onUploadLogoClick,
}: SmhLivePhonePreviewProps) {
  const [phoneTheme, setPhoneTheme] = useState<'dark' | 'light'>('dark');
  const [subTab, setSubTab] = useState<DemoSubTabKey>('main');
  const [activeTab, setActiveTab] = useState<PhoneTab>('menu');
  const [cart, setCart] = useState<DemoCartEntry[]>([]);
  const [copied, setCopied] = useState(false);

  // Light, optional customer checkout details
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<DemoOrderType>('delivery');
  const [addressOrNote, setAddressOrNote] = useState('');
  const [messageTick, setMessageTick] = useState(0);

  const meta = getDemoCategoryMeta(category);
  const visibleItems = getDemoItemsForSubTab(category, subTab, venueMode);
  const venueLabel = getVenueModeLabel(venueMode, lang);

  // Reset sub-tab and seed a matching starter item when specialty/mode changes,
  // preserving the owner's entered brand name, logo, and optional checkout info.
  useEffect(() => {
    setSubTab('main');
    setActiveTab('menu');
    const itemsForCat = getDemoItemsForCategory(category);
    const seed: DemoCartEntry[] = itemsForCat[0] ? [{ item: itemsForCat[0], quantity: 1 }] : [];
    if (venueMode === 'both') {
      const cafeStarter = getDemoItemsForCategory('cafe')[0];
      if (cafeStarter) seed.push({ item: cafeStarter, quantity: 1 });
    }
    setCart(seed);
  }, [category, venueMode]);

  const displayBrand = brandName.trim() || meta.defaultBrand[lang];
  const monogram = useMemo(() => getBrandMonogram(displayBrand), [displayBrand]);
  const cartCount = getDemoCartCount(cart);
  const cartTotal = getDemoCartTotal(cart);

  const waPreviewText = buildDemoWhatsAppOrderPreview({
    brandName: displayBrand,
    cart,
    lang,
    customerName,
    orderType,
    addressOrNote,
  });

  const agencyCloseUrl = buildSmhWhatsAppUrl(
    buildAgencyInquiryFromDemo({
      brandName: displayBrand,
      venueMode,
      specialtyLabel: meta.label[lang],
      lang,
    })
  );

  const formattedTime = useMemo(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, [messageTick]);

  const isLight = phoneTheme === 'light';

  const handleAdd = (item: DemoMenuItem) => {
    setCart((prev) => addItemToDemoCart(prev, item));
  };

  const handleQty = (itemId: string, delta: number) => {
    setCart((prev) => updateDemoCartQuantity(prev, itemId, delta));
  };

  const handleRemove = (itemId: string) => {
    setCart((prev) => removeDemoCartItem(prev, itemId));
  };

  const handleClear = () => {
    setCart(clearDemoCart());
  };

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

  // Strictly scoped inside-iPhone tokens (main page remains SMH Midnight Navy)
  const shellBg = isLight
    ? 'bg-[#FBF8F1] text-[#17202B]'
    : 'bg-[#041126] text-white';
  const cardBg = isLight
    ? 'bg-white border-[#E4DAC7] text-[#17202B]'
    : 'bg-[#081C40]/88 border-[#D3D3D3]/14 text-white';
  const mutedText = isLight ? 'text-[#5A6573]' : 'text-[#D3D3D3]/80';
  const dividerLine = isLight ? 'border-[#E5DCCB]' : 'border-[#D3D3D3]/14';
  const accentColor = isLight ? meta.accentLight : meta.accentDark;

  const getQtyInCart = (id: string) => cart.find((e) => e.item.id === id)?.quantity || 0;

  const subTabs: Array<{ key: DemoSubTabKey; label: string }> = [
    { key: 'main', label: meta.subTabs.main[lang] },
    { key: 'sides', label: meta.subTabs.sides[lang] },
  ];
  if (venueMode === 'both') {
    subTabs.push({
      key: 'cafe',
      label: lang === 'ar' ? 'ركن الكافيه' : 'Cafe Corner',
    });
  }

  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div
      className="relative mx-auto w-full max-w-[366px] select-none"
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
        {/* Inner black glass display bezel */}
        <div className="overflow-hidden rounded-[2.55rem] bg-black p-[4px]">
          {/* Active iPhone screen */}
          <div
            className={`relative flex h-[608px] flex-col overflow-hidden rounded-[2.3rem] transition-colors duration-300 ${shellBg}`}
          >
            {/* Authentic iOS Status Bar + Dynamic Island */}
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
              <span className="w-12 text-[11px] font-bold tracking-tight tabular-nums">9:41</span>

              {/* Dynamic Island pill */}
              <div
                aria-hidden="true"
                className="flex h-[22px] w-[86px] items-center justify-end rounded-full bg-black px-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#162033] ring-1 ring-[#2C3E5C]" />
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
                {/* Vivid Specialty Hero Banner inside the iPhone with Brand Logo + Name */}
                <div className="relative h-[142px] shrink-0 overflow-hidden bg-[#020D1E]">
                  <img
                    src={meta.heroImage}
                    alt={meta.label[lang]}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020D1E] via-[#020D1E]/55 to-[#020D1E]/28" />

                  {/* Top overlay controls inside hero banner: Demo badge + Light/Dark toggle */}
                  <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#020D1E]/72 px-2 py-0.5 text-[9px] font-bold text-[#FCD978] backdrop-blur-sm">
                      {lang === 'ar' ? `منيو تجريبي · ${venueLabel}` : `Demo · ${venueLabel}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoneTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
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
                      className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-[#020D1E]/75 px-2 text-[9px] font-bold text-[#FCD978] backdrop-blur-sm transition-colors hover:bg-[#081C40]"
                    >
                      {isLight ? (
                        <>
                          <Moon className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'داكن' : 'Dark'}</span>
                        </>
                      ) : (
                        <>
                          <Sun className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'فاتح' : 'Light'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Restaurant Logo (uploaded or crisp monogram) + Name */}
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end gap-2.5">
                    <button
                      type="button"
                      onClick={onUploadLogoClick}
                      title={
                        lang === 'ar'
                          ? 'اضغط لرفع لوجو مطعمك (اختياري)'
                          : 'Click to upload your logo (optional)'
                      }
                      className="group relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-[#DBA434]/85 bg-[#020D1E] shadow-lg transition-transform active:scale-95"
                    >
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt={displayBrand}
                          className="h-full w-full bg-white object-contain p-0.5"
                          data-testid="phone-uploaded-logo"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#081C40] to-[#020D1E] text-[#FCD978]">
                          <span className="text-base font-extrabold leading-none">{monogram}</span>
                          <ImagePlus
                            className="mt-0.5 h-2.5 w-2.5 opacity-60 transition-opacity group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </button>

                    <div className="min-w-0 flex-1 pb-0.5 text-white">
                      <h3
                        className="truncate text-[15px] font-extrabold leading-tight [text-shadow:0_2px_8px_rgba(2,13,30,0.9)]"
                        data-testid="phone-brand-heading"
                      >
                        {displayBrand}
                      </h3>
                      <p className="mt-0.5 truncate text-[10px] text-[#E6EBF0]/90">
                        {meta.tagline[lang]}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Tab Switcher */}
                <div className={`shrink-0 border-b px-3 py-2 ${dividerLine}`}>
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
                      className={`min-h-[30px] cursor-pointer rounded-lg text-[10.5px] font-bold transition-colors ${
                        isLight ? 'bg-[#020D1E] text-[#FCD978]' : 'bg-[#DBA434] text-[#020D1E]'
                      }`}
                    >
                      {lang === 'ar' ? '١. المنيو' : '1. Menu'}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={() => setActiveTab('cart')}
                      className={`min-h-[30px] cursor-pointer rounded-lg text-[10.5px] font-bold tabular-nums transition-colors ${mutedText}`}
                    >
                      {lang === 'ar' ? `٢. السلة (${cartCount})` : `2. Cart (${cartCount})`}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={openMessageTab}
                      className={`min-h-[30px] cursor-pointer rounded-lg text-[10.5px] font-bold transition-colors ${mutedText}`}
                    >
                      {lang === 'ar' ? '٣. واتساب' : '3. WhatsApp'}
                    </button>
                  </div>

                  {/* Dynamic sub-category pills */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {subTabs.map((tab) => {
                      const selected = subTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setSubTab(tab.key)}
                          aria-pressed={selected}
                          className={`min-h-[26px] cursor-pointer rounded-full border px-2.5 text-[10.5px] font-bold transition-colors ${
                            selected
                              ? isLight
                                ? 'border-[#020D1E] bg-[#020D1E] text-[#FCD978]'
                                : 'border-[#DBA434] bg-[#DBA434]/20 text-[#FCD978]'
                              : isLight
                              ? 'border-[#D7CCB8] bg-white text-[#5A6573]'
                              : 'border-white/15 bg-transparent text-[#D3D3D3]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dish Cards List */}
                <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2.5">
                  {visibleItems.map((item) => {
                    const qty = getQtyInCart(item.id);
                    return (
                      <article
                        key={item.id}
                        className={`flex gap-2.5 rounded-xl border p-2 transition-colors ${cardBg}`}
                      >
                        <div className="relative h-[74px] w-[74px] shrink-0 overflow-hidden rounded-lg bg-[#081C40]">
                          <img
                            src={item.image}
                            alt={item.name[lang]}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="truncate text-[11.5px] font-extrabold">
                                {item.name[lang]}
                              </h4>
                              {item.tag && (
                                <span
                                  className="shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-bold"
                                  style={{
                                    backgroundColor: isLight
                                      ? `${meta.accentLight}18`
                                      : `${meta.accentDark}24`,
                                    color: accentColor,
                                  }}
                                >
                                  {item.tag[lang]}
                                </span>
                              )}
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
                              style={{ color: accentColor }}
                            >
                              {formatDemoPrice(item.price, lang)}
                            </span>

                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleAdd(item)}
                                aria-label={
                                  lang === 'ar'
                                    ? `أضف ${item.name.ar} للسلة`
                                    : `Add ${item.name.en} to cart`
                                }
                                className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-bold transition-transform active:scale-95 ${
                                  isLight
                                    ? 'bg-[#020D1E] text-[#FCD978] hover:bg-[#081C40]'
                                    : 'bg-[#DBA434] text-[#020D1E] hover:bg-[#FCD978]'
                                }`}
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
                  })}
                </div>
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
                      {/* Cart Items */}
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
                                <strong style={{ color: accentColor }}>
                                  {formatDemoPrice(entry.item.price * entry.quantity, lang)}
                                </strong>
                              </p>
                            </div>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleQty(entry.item.id, -1)}
                                aria-label={
                                  lang === 'ar'
                                    ? `إنقاص ${entry.item.name.ar}`
                                    : `Decrease ${entry.item.name.en}`
                                }
                                className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border ${dividerLine}`}
                              >
                                <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQty(entry.item.id, 1)}
                                aria-label={
                                  lang === 'ar'
                                    ? `زيادة ${entry.item.name.ar}`
                                    : `Increase ${entry.item.name.en}`
                                }
                                className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border ${dividerLine}`}
                              >
                                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                              </button>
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

                      {/* Frictionless Optional Quick Details */}
                      <div className={`rounded-xl border p-2.5 ${cardBg}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-extrabold" style={{ color: accentColor }}>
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

                        {/* Delivery / Pickup Toggle */}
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
                                  ? 'المنطقة أو ملاحظة (مثلاً: سموحة - بدون شطة)'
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
                {/* WhatsApp Chat Header */}
                <div className="flex shrink-0 items-center gap-2.5 bg-[#075E54] px-3 py-2 text-white">
                  <button
                    type="button"
                    onClick={() => setActiveTab('cart')}
                    aria-label={lang === 'ar' ? 'الرجوع لتعديل الطلب' : 'Back to edit order'}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-white/10"
                  >
                    <BackArrow className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-[#020D1E] text-[11px] font-extrabold text-[#FCD978]">
                    {logoUrl ? (
                      <img src={logoUrl} alt="" className="h-full w-full bg-white object-contain" />
                    ) : (
                      monogram
                    )}
                  </div>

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

                {/* Chat Canvas */}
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

                    {/* Outgoing WhatsApp Message Bubble */}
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

                    {/* Honest demo disclosure */}
                    <p className="rounded-lg bg-[#182229]/90 px-2.5 py-1.5 text-[9.5px] leading-relaxed text-[#9DB0B9]">
                      {lang === 'ar'
                        ? 'شفافية: دي محاكاة شكل وصول الرسالة لصاحب المطعم — لم يتم إرسال أي طلب فعلي.'
                        : 'Demo only: this simulates how the order reaches the restaurant — no real order is sent.'}
                    </p>
                  </div>

                  {/* Sales Closing Moment right after owner experiences their own message */}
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

            {/* Sticky Bottom Bar inside iPhone (shown on Menu & Cart views) */}
            {activeTab !== 'message' && (
              <div
                className={`shrink-0 border-t px-3.5 py-2.5 ${dividerLine} ${
                  isLight ? 'bg-[#F4EFE4]' : 'bg-[#020D1E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className={`text-[9.5px] font-semibold ${mutedText}`}>
                      {lang === 'ar' ? `الإجمالي (${cartCount} صنف)` : `Total (${cartCount} items)`}
                    </p>
                    <p
                      className="text-sm font-extrabold tabular-nums"
                      data-testid="phone-total-amount"
                      style={{ color: accentColor }}
                    >
                      {formatDemoPrice(cartTotal, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (activeTab === 'menu' ? setActiveTab('cart') : openMessageTab())}
                    data-testid="phone-primary-step-btn"
                    className="smh-btn-glow inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#074C40] px-3 text-[10.5px] font-bold text-white transition-colors hover:bg-[#0A6253]"
                  >
                    {activeTab === 'menu' ? (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5 text-[#FCD978]" aria-hidden="true" />
                        <span>{lang === 'ar' ? 'كمّل الطلب' : 'Continue'}</span>
                      </>
                    ) : (
                      <>
                        <MessageSquareText
                          className="h-3.5 w-3.5 text-[#FCD978]"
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
