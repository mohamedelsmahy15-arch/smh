import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Maximize2,
  MessageCircle,
  Minimize2,
  Palette,
  QrCode,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Store,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import type { AppConfig } from '../types';
import {
  CHALLENGE_STAGES,
  buildSmhProjectRequestMessage,
  computeChallengeSummary,
  formatPresetTransition,
  getChallengeHostPrompt,
  getChallengeStageDef,
  getChallengeVocabulary,
  isStageGoalCompleted,
  type ChallengeProgress,
  type ChallengeStageId,
} from '../../js/challenge.js';
import { buildWhatsAppUrl, copyTextSafely } from '../../js/whatsapp.js';
import { SMH_AGENCY_META, SMH_CATALOG, type SampleKey } from '../config/smhCatalog';
import {
  SMH_STYLE_FILTER_TABS,
  filterOrderedPresetsByMood,
  getNextSmartPresetKey,
  getPresetShortTitle,
  orderPresetEntries,
  type SmhStyleFilter,
} from '../config/smhStyleMeta';

interface OwnerChallengeGuideProps {
  config: AppConfig;
  activeSample: SampleKey;
  activePreset: string;
  state: ChallengeProgress;
  welcomeOpen: boolean;
  minimized: boolean;
  hasCartBar: boolean;
  hubOpen: boolean;
  firstEditableItemName?: string;
  initialShowRequest?: boolean;
  isCustomizedPreview?: boolean;
  presetBrandName?: string;
  onAcceptChallenge: (customBrandName?: string) => void;
  onDismissWelcome: () => void;
  onCloseChallenge: () => void;
  onToggleMinimize: () => void;
  onGoToStage: (stage: ChallengeStageId) => void;
  onSwitchPreset: (preset: string) => void;
  onQuickEditPrice?: () => void;
  onTestCustomerOrder?: () => void;
  onInspectMenuLive?: () => void;
  onScrollToMenu: () => void;
  onSwitchSample: (sample: SampleKey) => void;
  onDownloadConfig: () => void;
  onRestartChallenge: () => void;
  onFinishAndViewSite: () => void;
}

const SURFACE_STYLE = {
  backgroundColor: 'rgba(13, 16, 22, 0.97)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 28px 80px rgba(0, 0, 0, 0.68)',
};

const CHAMPAGNE_BTN_CLASS =
  'bg-[#e2c278] text-[#111214] shadow-[0_6px_24px_rgba(226,194,120,0.22)] hover:bg-[#ecd08b] active:scale-[0.985]';

const SHORT_NICHE_LABEL: Record<SampleKey, string> = {
  waqid: 'مشويات',
  seafood: 'سي فود',
  gelato: 'جيلاتي',
  cafe: 'كافيه',
  clinic: 'عيادة',
  fashion: 'ملابس',
};

export function OwnerChallengeGuide({
  config,
  activeSample,
  activePreset,
  state,
  welcomeOpen,
  minimized,
  hasCartBar,
  hubOpen,
  firstEditableItemName,
  initialShowRequest = false,
  isCustomizedPreview = false,
  presetBrandName,
  onAcceptChallenge,
  onDismissWelcome,
  onCloseChallenge,
  onToggleMinimize,
  onGoToStage,
  onSwitchPreset,
  onQuickEditPrice,
  onTestCustomerOrder,
  onInspectMenuLive,
  onScrollToMenu,
  onSwitchSample,
  onDownloadConfig,
  onRestartChallenge,
  onFinishAndViewSite,
}: OwnerChallengeGuideProps) {
  const [brandInput, setBrandInput] = useState(state.customBrandName || presetBrandName || '');
  const [editingBrandInWelcome, setEditingBrandInWelcome] = useState(false);
  const [showRequestBrief, setShowRequestBrief] = useState(initialShowRequest);
  const [requestNote, setRequestNote] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [styleFilter, setStyleFilter] = useState<SmhStyleFilter>('recommended');
  const [hubExpanded, setHubExpanded] = useState(false);
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [showMoreVictoryOptions, setShowMoreVictoryOptions] = useState(false);

  const isDialogOpen = welcomeOpen || (state.accepted && state.stage === 'victory');

  useEffect(() => {
    setHubExpanded(false);
    setHeroExpanded(false);
  }, [hubOpen, state.stage]);

  useEffect(() => {
    setEditingBrandInWelcome(false);
    setShowMoreVictoryOptions(false);
  }, [welcomeOpen, state.stage]);

  useEffect(() => {
    setBrandInput(state.customBrandName || presetBrandName || '');
  }, [activeSample, state.customBrandName, presetBrandName]);

  useEffect(() => {
    if (state.stage === 'victory' && initialShowRequest) {
      setShowRequestBrief(true);
    } else if (state.stage !== 'victory') {
      setShowRequestBrief(false);
    }
  }, [state.stage, initialShowRequest]);

  // Lock background scroll and allow Escape dismissal for Welcome & Victory sheets
  useEffect(() => {
    if (!isDialogOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (welcomeOpen) onDismissWelcome();
        else onFinishAndViewSite();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDialogOpen, welcomeOpen, onDismissWelcome, onFinishAndViewSite]);

  const baseShopName = config.business.name || 'مطعمك';
  const resolvedPresetBrand = (presetBrandName || '').trim();
  const hasPrefilledBrand = isCustomizedPreview || Boolean(resolvedPresetBrand);
  const livePreviewName = brandInput.trim() || resolvedPresetBrand || baseShopName;
  const shopName = state.customBrandName || resolvedPresetBrand || baseShopName;
  const vocab = getChallengeVocabulary(config.business.businessType, config.business.mode);
  const heroImage = config.hero?.image || '';
  const orderedPresets = useMemo(
    () =>
      orderPresetEntries(
        Object.entries(config.theme?.presets || {}),
        config.business.businessType
      ),
    [config.theme?.presets, config.business.businessType]
  );
  const filteredPresets = useMemo(
    () => filterOrderedPresetsByMood(orderedPresets, styleFilter),
    [orderedPresets, styleFilter]
  );
  const nextSmartPresetKey = getNextSmartPresetKey(
    activePreset,
    filteredPresets.length > 1 ? filteredPresets : orderedPresets
  );
  const initialPresetLabel = getPresetShortTitle(
    state.initialPreset,
    config.theme?.presets?.[state.initialPreset]?.label || state.initialPreset
  );
  const activePresetLabel = getPresetShortTitle(
    activePreset,
    config.theme?.presets?.[activePreset]?.label || activePreset
  );
  const activePresetAccent = config.theme?.presets?.[activePreset]?.colors?.accent || '#e2c278';
  const stageDef = getChallengeStageDef(state.stage);
  const goalDone = isStageGoalCompleted(state, state.stage);
  const summary = computeChallengeSummary(state);
  const testedOrderDone = Boolean(state.testedOrder && state.testedOrder > 0);
  const activeCatalogMeta = SMH_CATALOG.find((item) => item.key === activeSample);

  // 1) Apple-grade Keynote Welcome Sheet with Micro-Personalization & Niche Selector
  if (welcomeOpen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="challenge-welcome-title"
        className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4"
        style={{ backgroundColor: 'rgba(6, 8, 12, 0.82)' }}
        dir="rtl"
        onClick={(e) => {
          if (e.target === e.currentTarget) onDismissWelcome();
        }}
      >
        <div
          className="relative grid max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-white/12 md:grid-cols-12 md:overflow-hidden"
          style={SURFACE_STYLE}
        >
          <button
            type="button"
            onClick={onDismissWelcome}
            aria-label="إغلاق التجربة"
            className="absolute top-3.5 left-3.5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-black/55 text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Right Visual Proof Pane (Actual Shop Hero reflecting live typed brand name) */}
          <div className="relative flex min-h-[170px] flex-col justify-between overflow-hidden bg-zinc-900 p-5 md:col-span-5 md:min-h-full">
            {heroImage && (
              <img
                src={heroImage}
                alt={livePreviewName}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(9,11,15,0.94) 0%, rgba(9,11,15,0.45) 54%, rgba(9,11,15,0.68) 100%)',
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-bold text-zinc-100">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e2c278]" aria-hidden="true" />
                {hasPrefilledBrand ? 'معاينة باسم نشاطك' : 'معاينة حيّة من SMH'}
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#e2c278]">
                {hasPrefilledBrand ? 'جاهزة للتجربة فوراً' : config.business.latinName}
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold leading-snug text-white">
                {livePreviewName}
              </p>
              <p className="mt-1 text-xs text-zinc-300">
                {config.business.businessType} · {config.business.city}
              </p>
            </div>
          </div>

          {/* Left Calm Editorial Pane */}
          <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-7">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-[#e2c278]">
                {hasPrefilledBrand ? 'أهلاً بيك في جولة صاحب المكان · 30 ثانية' : vocab.welcomeHint}
              </p>

              <h2
                id="challenge-welcome-title"
                className="mt-1.5 text-xl font-extrabold leading-snug tracking-tight text-white sm:text-[1.6rem]"
                style={{ textWrap: 'balance' }}
              >
                {hasPrefilledBrand
                  ? `كل بيانات «${livePreviewName}» جاهزة — ابدأ التحدي!`
                  : `جرّب «${livePreviewName}» كأنه موقعك الحقيقي.`}
              </h2>

              {hasPrefilledBrand ? (
                /* Locked Pride Summary Card — NO redundant re-entry! */
                <div className="mt-4 rounded-2xl border border-[#e2c278]/30 bg-[#e2c278]/[0.07] p-3.5">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-[#f3dfb0]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e2c278]" aria-hidden="true" />
                        <span className="truncate">{livePreviewName}</span>
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                        {config.business.businessType} · {config.business.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingBrandInWelcome((v) => !v)}
                      className="shrink-0 cursor-pointer rounded-lg border border-white/14 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#e2c278]/50 hover:text-white"
                    >
                      {editingBrandInWelcome ? 'إخفاء' : 'تعديل الاسم'}
                    </button>
                  </div>

                  {editingBrandInWelcome && (
                    <div className="mt-3 border-t border-white/10 pt-3">
                      <label
                        htmlFor="challenge-brand-input"
                        className="block text-[11px] font-semibold text-zinc-300"
                      >
                        تعديل اسم نشاطك
                      </label>
                      <input
                        id="challenge-brand-input"
                        type="text"
                        maxLength={40}
                        value={brandInput}
                        onChange={(e) => setBrandInput(e.target.value)}
                        placeholder={`مثال: ${baseShopName}`}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/14 bg-black/30 px-3.5 text-sm font-medium text-white placeholder-zinc-500 outline-none transition focus:border-[#e2c278]"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Niche Quick-Picker (shown only on generic links where user hasn't picked specialties yet) */}
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold text-zinc-400">اختار مجال نشاطك:</p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
                      {SMH_CATALOG.map((item) => {
                        const active = item.key === activeSample;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => onSwitchSample(item.key)}
                            className={`min-h-[32px] cursor-pointer rounded-xl border px-3 text-[11px] font-bold transition ${
                              active
                                ? 'border-[#e2c278] bg-[#e2c278]/15 text-[#e2c278]'
                                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            {SHORT_NICHE_LABEL[item.key] || item.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Personal Brand Name Input */}
                  <div className="mt-4">
                    <label
                      htmlFor="challenge-brand-input"
                      className="block text-[11px] font-semibold text-zinc-300"
                    >
                      اكتب اسم نشاطك <span className="font-normal text-zinc-500">(اختياري — يتطبق فوراً جوه المعاينة)</span>
                    </label>
                    <input
                      id="challenge-brand-input"
                      type="text"
                      maxLength={40}
                      value={brandInput}
                      onChange={(e) => setBrandInput(e.target.value)}
                      placeholder={`مثال: ${config.business.name || 'مطعم الباشا'}`}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/14 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-zinc-500 outline-none transition focus:border-[#e2c278]"
                    />
                  </div>
                </>
              )}

              {/* Hairline-divided 4-step list */}
              <ul className="mt-4 divide-y divide-white/8 border-y border-white/8">
                {[
                  {
                    code: '01',
                    label: vocab.stepPreviewLabel,
                    Icon: Eye,
                  },
                  { code: '02', label: 'تبديل الستايل والألوان فوراً', Icon: Palette },
                  { code: '03', label: vocab.stepEditLabel, Icon: UtensilsCrossed },
                  { code: '04', label: 'تجهيز كود QR وطلب نسختك من SMH', Icon: QrCode },
                ].map(({ code, label, Icon }) => (
                  <li key={code} className="flex items-center gap-3 py-2">
                    <span className="w-5 shrink-0 font-mono text-[11px] font-semibold text-zinc-500 tabular-nums">
                      {code}
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#e2c278]" aria-hidden="true" />
                    <span className="text-xs font-medium text-zinc-200">{label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onAcceptChallenge(brandInput.trim() || resolvedPresetBrand)}
                className={`inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold transition ${CHAMPAGNE_BTN_CLASS}`}
              >
                <span>
                  {hasPrefilledBrand
                    ? `ابدأ التحدي على «${livePreviewName}»`
                    : brandInput.trim()
                      ? `ابدأ على «${brandInput.trim()}»`
                      : 'اقبل التحدي وابدأ'}
                </span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onDismissWelcome}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-2xl border border-white/12 px-5 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
              >
                تصفح عادي
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!state.accepted) {
    return null;
  }

  // 2) Victory Receipt Sheet + SMH Project Conversion Bridge
  if (state.stage === 'victory') {
    const otherShops = SMH_CATALOG.filter((item) => item.key !== activeSample).slice(0, 3);
    const presetTransition = formatPresetTransition(initialPresetLabel, activePresetLabel);

    const requestMessage = buildSmhProjectRequestMessage({
      templateName: isCustomizedPreview
        ? shopName
        : activeCatalogMeta?.name || baseShopName,
      businessType: config.business.businessType,
      customBrandName: state.customBrandName || (isCustomizedPreview ? resolvedPresetBrand : null),
      city: config.business.city,
      mode: config.business.mode,
      presetTransition,
      editedItemName: summary.editedMenu ? state.lastModifiedItemName : null,
      editedDetail: summary.editedMenu ? state.lastModifiedDetail : null,
      qrTested: summary.builtQr,
      orderFlowTested: testedOrderDone,
      note: requestNote,
    });

    const hasSmhWhatsapp = Boolean(SMH_AGENCY_META.whatsapp.trim());
    const smhWaHref = hasSmhWhatsapp
      ? buildWhatsAppUrl(SMH_AGENCY_META.whatsapp, requestMessage)
      : '#';

    const handleCopyBrief = async () => {
      const ok = await copyTextSafely(requestMessage);
      if (ok) {
        setCopiedBrief(true);
        window.setTimeout(() => setCopiedBrief(false), 2200);
      }
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="challenge-victory-title"
        className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4"
        style={{ backgroundColor: 'rgba(6, 8, 12, 0.82)' }}
        dir="rtl"
        onClick={(e) => {
          if (e.target === e.currentTarget) onFinishAndViewSite();
        }}
      >
        <div
          className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/12"
          style={SURFACE_STYLE}
        >
          <button
            type="button"
            onClick={onFinishAndViewSite}
            aria-label="إغلاق ومشاهدة الموقع"
            className="absolute top-4 left-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-black/40 text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {!showRequestBrief ? (
            <div className="p-6 sm:p-8">
              {/* Compact Shop Header with real thumbnail */}
              <div className="flex items-center gap-4 pl-10">
                {heroImage && (
                  <img
                    src={heroImage}
                    alt={shopName}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-white/12 object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {summary.milestonesDone > 0 ? (
                      <>
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-300">
                          اكتملت {summary.milestonesDone} من {summary.totalMilestones} مهام ({summary.scorePercent}%)
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#e2c278]/20 text-[#e2c278]">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-semibold text-[#e2c278]">
                          معاينة جاهزة للطلب أو التخصيص
                        </span>
                      </>
                    )}
                  </div>
                  <h2
                    id="challenge-victory-title"
                    className="mt-1 text-xl font-extrabold leading-snug tracking-tight text-white sm:text-2xl"
                  >
                    تصميم «{shopName}» جاهز للمعاينة
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {getChallengeHostPrompt('victory', shopName, config.business.businessType, config.business.mode)}
              </p>

              {/* Hairline-divided Before -> After Proof Ledger */}
              <div className="mt-5 divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {state.customBrandName && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-xs font-semibold text-zinc-400">الاسم المخصّص</span>
                    <span className="text-left text-xs font-bold text-[#e2c278] sm:text-sm">
                      {state.customBrandName}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                      style={{ backgroundColor: activePresetAccent }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-zinc-400">الهوية البصرية</span>
                  </div>
                  <span className="text-left text-xs font-bold text-white sm:text-sm">
                    {presetTransition}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs font-semibold text-zinc-400">{vocab.catalogAndPricesLabel}</span>
                  <span className="text-left text-xs font-bold text-white sm:text-sm">
                    {summary.editedMenu
                      ? state.lastModifiedDetail
                        ? `${state.lastModifiedItemName || 'صنف'}: ${state.lastModifiedDetail}`
                        : state.lastModifiedItemName
                          ? `عدّلت «${state.lastModifiedItemName}»`
                          : `تم حفظ ${state.menuSaved} تعديل`
                      : 'بدون تغيير (متاح دائماً)'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs font-semibold text-zinc-400">{vocab.qrLedgerLabel}</span>
                  <span className="text-left text-xs font-bold text-white sm:text-sm">
                    {summary.builtQr ? 'تم تجربته وتجهيزه للطباعة' : 'جاهز للإنشاء داخل اللوحة'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs font-semibold text-zinc-400">{vocab.flowLedgerLabel}</span>
                  <span
                    className={`text-left text-xs font-bold sm:text-sm ${
                      testedOrderDone ? 'text-emerald-300' : 'text-zinc-300'
                    }`}
                  >
                    {testedOrderDone ? 'جرّبتها بنفسك ✓' : 'متاحة للتجربة من الصفحة'}
                  </span>
                </div>
              </div>

              {/* Primary Conversion Bridge — 2 Focused Actions Only (Zero Paradox of Choice) */}
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowRequestBrief(true)}
                  className={`inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-[13px] font-extrabold transition sm:px-5 sm:text-sm ${CHAMPAGNE_BTN_CLASS}`}
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>حوّل «{shopName}» لموقع حقيقي</span>
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onFinishAndViewSite}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/14 bg-white/[0.04] px-4 text-xs font-bold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <Eye className="h-4 w-4 text-[#e2c278]" aria-hidden="true" />
                  <span>شوف موقعك بالتعديلات</span>
                </button>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                معاينة محلية على جهازك — عند التنفيذ الفعلي مع SMH بنركّب دومين خاص باسمك وصورك وأسعارك الحقيقية ورقم واتساب مطعمك.
              </p>

              {/* Calm Collapsed Extra Options (Keeps config/restart/other-shops out of the primary buying path) */}
              <div className="mt-4 border-t border-white/8 pt-3">
                <button
                  type="button"
                  aria-expanded={showMoreVictoryOptions}
                  onClick={() => setShowMoreVictoryOptions((v) => !v)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-1 py-1.5 text-[11px] font-semibold text-zinc-400 transition hover:text-zinc-200"
                >
                  <span>خيارات إضافية (إعادة التجربة أو حفظ نسخة)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${showMoreVictoryOptions ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {showMoreVictoryOptions && (
                  <div className="mt-2.5 space-y-3 rounded-2xl border border-white/8 bg-white/[0.025] p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={onRestartChallenge}
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-zinc-200 transition hover:border-[#e2c278]/40 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
                        <span>إعادة الجولة</span>
                      </button>
                      <button
                        type="button"
                        onClick={onDownloadConfig}
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                        <span>تحميل نسخة احتياطية</span>
                      </button>
                    </div>

                    {!isCustomizedPreview && otherShops.length > 0 && (
                      <div className="border-t border-white/8 pt-2.5">
                        <p className="mb-2 text-[11px] font-semibold text-zinc-400">
                          جرّب التحدي على مجال تاني:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {otherShops.map((shop) => (
                            <button
                              key={shop.key}
                              type="button"
                              onClick={() => onSwitchSample(shop.key)}
                              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-zinc-200 transition hover:border-[#e2c278]/50 hover:text-white"
                            >
                              <Store className="h-3 w-3 text-[#e2c278]" aria-hidden="true" />
                              <span>{shop.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* SMH Ready-to-Send Project Request Brief View */
            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-2 pl-11">
                <button
                  type="button"
                  onClick={() => setShowRequestBrief(false)}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-zinc-300 transition hover:border-white/30 hover:text-white"
                  aria-label="الرجوع لملخص النتيجة"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#e2c278]">
                    {SMH_AGENCY_META.brandName}
                  </p>
                  <h2
                    id="challenge-victory-title"
                    className="text-lg font-extrabold leading-snug text-white sm:text-xl"
                  >
                    ملخص طلب تنفيذ موقع «{shopName}»
                  </h2>
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                جهّزنا لك رسالة مرتبة بكل اختياراتك (القالب، الألوان، التعديلات، وQR) — تقدر تضيف أي ملاحظة وتنسخها أو تبعتها لفريق SMH مباشرة.
              </p>

              {/* Optional short note */}
              <div className="mt-4">
                <label
                  htmlFor="smh-request-note"
                  className="block text-[11px] font-semibold text-zinc-300"
                >
                  ملاحظة إضافية لفريق SMH <span className="font-normal text-zinc-500">(اختياري)</span>
                </label>
                <input
                  id="smh-request-note"
                  type="text"
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  placeholder={vocab.notePlaceholder}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/14 bg-white/[0.04] px-3.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#e2c278] sm:text-sm"
                />
              </div>

              {/* Ready Brief Preview Card */}
              <div className="mt-3.5 rounded-2xl border border-emerald-500/25 bg-[#0f1f19] p-4">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    رسالة طلب جاهزة
                  </span>
                  <span className="text-zinc-400">محدّثة باختياراتك</span>
                </div>
                <p className="whitespace-pre-wrap break-words font-sans text-xs leading-[1.75] text-[#eef7f2]">
                  {requestMessage}
                </p>
              </div>

              {/* Reassurance Notice referencing centralized SMH WhatsApp */}
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[11px] leading-relaxed text-zinc-400">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e2c278]" aria-hidden="true" />
                <span>
                  {hasSmhWhatsapp ? (
                    <>
                      بالضغط على واتساب تُفتح الرسالة جاهزة لفريق SMH على الرقم الرسمي{' '}
                      <span dir="ltr" className="font-mono font-semibold text-zinc-200">
                        {SMH_AGENCY_META.phoneDisplay || SMH_AGENCY_META.whatsapp}
                      </span>
                      {' '}للرد عليك بتفاصيل التنفيذ.
                    </>
                  ) : (
                    'رقم واتساب SMH الفعلي غير مضبوط في نسخة العرض — انسخ الرسالة وأرسلها لفريق SMH عبر قناتك الرسمية.'
                  )}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                {hasSmhWhatsapp && (
                  <a
                    href={smhWaHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 text-sm font-bold text-[#072613] shadow-[0_6px_24px_rgba(37,211,102,0.22)] transition hover:opacity-92 active:scale-[0.985]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>إرسال عبر واتساب لـ SMH</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold transition ${
                    hasSmhWhatsapp
                      ? copiedBrief
                        ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border border-white/14 bg-white/[0.04] text-zinc-100 hover:border-white/25 hover:bg-white/[0.08]'
                      : copiedBrief
                        ? 'flex-1 bg-emerald-500 text-slate-950'
                        : `flex-1 ${CHAMPAGNE_BTN_CLASS}`
                  }`}
                >
                  {copiedBrief ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{hasSmhWhatsapp ? 'نسخ الرسالة' : 'نسخ تفاصيل طلبي لـ SMH'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3) Minimized Floating Pill
  if (minimized) {
    return (
      <div
        dir="rtl"
        className={`fixed right-3 z-[60] sm:right-5 ${
          hubOpen
            ? 'bottom-3'
            : hasCartBar
              ? 'bottom-[5.25rem] md:bottom-5'
              : 'bottom-[4.75rem] md:bottom-5'
        }`}
      >
        <button
          type="button"
          onClick={onToggleMinimize}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-white/16 px-4 text-xs font-bold text-zinc-100 transition hover:border-[#e2c278]/60"
          style={SURFACE_STYLE}
        >
          <span className="font-mono text-[11px] font-bold text-[#e2c278] tabular-nums">
            {stageDef.code}/04
          </span>
          <span>{stageDef.shortTitle}</span>
          <Maximize2 className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 4) Compact Single-Row Docked Strip when Merchant Hub is open (prevents covering inputs on mobile)
  const canHighlightNext = state.stage === 'hero' || goalDone;
  const activeStepPercent = Math.min(100, Math.round((stageDef.stepNumber / 4) * 100));
  const nextStageId: ChallengeStageId =
    state.stage === 'hero'
      ? 'style'
      : state.stage === 'style'
        ? 'menu'
        : state.stage === 'menu'
          ? 'qr'
          : 'victory';
  const nextStageLabel =
    state.stage === 'hero'
      ? 'بدّل الستايل'
      : state.stage === 'style'
        ? vocab.nextToMenuBtn
        : state.stage === 'menu'
          ? 'كود QR'
          : 'النتيجة';

  if (hubOpen && !hubExpanded) {
    return (
      <aside
        role="region"
        aria-label="شريط التحدي المختصر"
        dir="rtl"
        data-testid="challenge-hub-slim-bar"
        className="fixed inset-x-2.5 bottom-2.5 z-[60] mx-auto max-w-4xl sm:inset-x-4 sm:bottom-3"
      >
        <div
          className="overflow-hidden rounded-2xl border border-white/14"
          style={SURFACE_STYLE}
        >
          <div className="h-[2px] w-full bg-white/8">
            <div
              className="h-full bg-[#e2c278] transition-all duration-300"
              style={{ width: `${activeStepPercent}%` }}
            />
          </div>
          <div className="flex min-h-[54px] items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className={`inline-flex h-6 shrink-0 items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-bold tabular-nums ${
                  goalDone && state.stage !== 'hero'
                    ? 'bg-emerald-500/18 text-emerald-300'
                    : 'bg-[#e2c278]/16 text-[#e2c278]'
                }`}
              >
                {goalDone && state.stage !== 'hero' ? '✓' : `${stageDef.code}/04`}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-white sm:text-xs">
                  {goalDone && state.stage !== 'hero'
                    ? state.stage === 'menu'
                      ? state.lastModifiedDetail
                        ? (
                            <>
                              <span className="sm:hidden">اتطبّق ✓</span>
                              <span className="hidden sm:inline">
                                اتعدّل «{state.lastModifiedItemName || 'الصنف'}» ({state.lastModifiedDetail}) جوه المنيو ✓
                              </span>
                            </>
                          )
                        : (
                            <>
                              <span className="sm:hidden">اتحفظ ✓</span>
                              <span className="hidden sm:inline">اتحفظ التعديل جوه المنيو ✓</span>
                            </>
                          )
                      : 'جاهز للخطوة التالية ✓'
                    : state.stage === 'menu'
                      ? (
                          <>
                            <span className="sm:hidden">عدّل أو جرّب</span>
                            <span className="hidden sm:inline">عدّل أي سعر أو اضغط تجربة سريعة</span>
                          </>
                        )
                      : state.stage === 'qr'
                        ? 'جهّز كود QR للطاولات'
                        : stageDef.shortTitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {state.stage === 'menu' && onQuickEditPrice && !goalDone && (
                <button
                  type="button"
                  onClick={onQuickEditPrice}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#e2c278]/40 bg-[#e2c278]/12 px-2.5 text-[11px] font-bold text-[#e2c278] transition hover:bg-[#e2c278]/20 whitespace-nowrap"
                >
                  <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>+10 ج</span>
                </button>
              )}

              {state.stage === 'menu' && onInspectMenuLive && goalDone && (
                <button
                  type="button"
                  onClick={onInspectMenuLive}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/20 whitespace-nowrap"
                >
                  <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>شوفها</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onGoToStage(nextStageId)}
                className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 text-[11px] font-bold transition whitespace-nowrap ${
                  canHighlightNext
                    ? CHAMPAGNE_BTN_CLASS
                    : 'border border-[#e2c278]/40 bg-[#e2c278]/14 text-[#e2c278] hover:bg-[#e2c278]/22'
                }`}
              >
                <span>{nextStageLabel}</span>
                <ArrowLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setHubExpanded(true)}
                aria-label="إظهار تفاصيل الخطوة"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onCloseChallenge}
                aria-label="إنهاء التجربة"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // 5) Full Docked Interactive Host Bar (Steps 1–4)
  // On mobile (< md), keep a sleek single-row strip when browsing the live site so Hero CTAs stay unobstructed.
  const useCompactMobileHeroStrip =
    !hubOpen &&
    (state.stage === 'hero' || state.stage === 'menu' || state.stage === 'qr') &&
    !heroExpanded;

  return (
    <aside
      role="region"
      aria-label="دليل التجربة التفاعلية"
      dir="rtl"
      className={`fixed inset-x-3 z-[60] mx-auto max-w-4xl sm:inset-x-4 ${
        hubOpen
          ? 'bottom-3'
          : hasCartBar
            ? 'bottom-[5rem] md:bottom-4'
            : 'bottom-[4.25rem] md:bottom-4'
      }`}
    >
      {useCompactMobileHeroStrip && (
        <div
          data-testid="challenge-mobile-hero-strip"
          className="overflow-hidden rounded-2xl border border-white/16 md:hidden"
          style={SURFACE_STYLE}
        >
          <div className="h-[2px] w-full bg-white/8">
            <div
              className="h-full bg-[#e2c278] transition-all duration-300"
              style={{ width: `${activeStepPercent}%` }}
            />
          </div>
          <div className="flex min-h-[50px] items-center justify-between gap-1.5 px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="inline-flex h-6 shrink-0 items-center justify-center rounded-md bg-[#e2c278]/16 px-1.5 font-mono text-[10px] font-bold text-[#e2c278] tabular-nums">
                {stageDef.code}/04
              </span>
              {onTestCustomerOrder && (
                <button
                  type="button"
                  onClick={onTestCustomerOrder}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/14 px-2.5 text-[11px] font-bold text-emerald-300"
                >
                  <ShoppingBag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>جرّب الإضافات</span>
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onGoToStage(nextStageId)}
                className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-bold ${CHAMPAGNE_BTN_CLASS}`}
              >
                <span>{nextStageLabel}</span>
                <ArrowLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setHeroExpanded(true)}
                aria-label="إظهار تفاصيل الخطوة"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCloseChallenge}
                aria-label="إنهاء التجربة"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`overflow-hidden rounded-[22px] border border-white/14 ${
          useCompactMobileHeroStrip ? 'hidden md:block' : 'block'
        }`}
        style={SURFACE_STYLE}
      >
        {/* Progress Hairline */}
        <div className="h-[3px] w-full bg-white/8">
          <div
            className="h-full bg-[#e2c278] transition-all duration-300"
            style={{ width: `${activeStepPercent}%` }}
          />
        </div>

        {/* Minimal Header Stepper */}
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-3.5 py-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {CHALLENGE_STAGES.slice(0, 4).map((item) => {
              const isCurrent = item.id === state.stage;
              const isDone =
                item.id === 'hero'
                  ? state.stage !== 'hero'
                  : isStageGoalCompleted(state, item.id);
              const stepLabel = item.id === 'menu' ? vocab.menuShort : item.shortTitle;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onGoToStage(item.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    isCurrent
                      ? 'bg-[#e2c278]/14 text-white ring-1 ring-[#e2c278]/35'
                      : isDone
                        ? 'text-emerald-300 hover:bg-white/5'
                        : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isCurrent ? 'text-[#e2c278]' : isDone ? 'text-emerald-300' : 'text-zinc-500'
                    }`}
                  >
                    {isDone && !isCurrent ? '✓' : item.code}
                  </span>
                  <span className={isCurrent ? 'inline' : 'hidden sm:inline'}>{stepLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <span className="ml-1 hidden rounded-md bg-white/6 px-2 py-0.5 font-mono text-[10px] font-bold text-[#e2c278] tabular-nums sm:inline">
              {activeStepPercent}%
            </span>
            <button
              type="button"
              onClick={() => (hubOpen ? setHubExpanded(false) : onToggleMinimize())}
              aria-label="تصغير الدليل"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onCloseChallenge}
              aria-label="إنهاء التجربة"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/8 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={state.stage === 'style' ? 'px-3.5 py-2 sm:px-4 sm:py-2' : 'px-3.5 py-2.5 sm:px-5 sm:py-3'}>
          {/* Calm Editorial Copy (hidden during Stage 2 so the Hero CTA stays 100% unobstructed) */}
          <div className={state.stage === 'style' ? 'hidden' : 'block'}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p
                  className={`text-[11px] font-semibold ${
                    goalDone && state.stage !== 'hero' ? 'text-emerald-300' : 'text-[#e2c278]'
                  }`}
                >
                  {goalDone && state.stage !== 'hero'
                    ? '✓ تم التنفيذ بنجاح'
                    : state.stage === 'menu'
                      ? vocab.menuEyebrow
                      : state.stage === 'qr'
                        ? vocab.qrEyebrow
                        : stageDef.hostEyebrow}
                </p>
                <p className="mt-0.5 text-sm font-semibold leading-snug text-white">
                  {goalDone && state.stage !== 'hero'
                    ? state.stage === 'menu'
                      ? vocab.menuSuccessLine
                      : state.stage === 'qr'
                        ? vocab.qrSuccessLine
                        : stageDef.successLine
                    : getChallengeHostPrompt(
                        state.stage,
                        shopName,
                        config.business.businessType,
                        config.business.mode
                      )}
                </p>
                {(!goalDone || state.stage === 'hero') && (
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {state.stage === 'hero'
                      ? vocab.heroHint
                      : state.stage === 'menu'
                        ? vocab.menuHint
                        : state.stage === 'qr'
                          ? vocab.qrHint
                          : stageDef.hostHint}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Stage 2: Sleek Smart Style Switcher (Zero truncation, specialty mood filters, 1-tap next) */}
          {state.stage === 'style' && orderedPresets.length > 0 && (
            <div data-testid="challenge-style-switcher">
              {/* Filter Tabs + Live Count + Smart Cycle Button (single ultra-compact row) */}
              <div className="flex items-center justify-between gap-2 pb-1.5">
                <div className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto">
                  {SMH_STYLE_FILTER_TABS.map((f) => {
                    const active = styleFilter === f.key;
                    const count =
                      f.key === 'all'
                        ? orderedPresets.length
                        : f.key === 'recommended'
                          ? orderedPresets.filter((p) => p.recommended).length
                          : orderedPresets.filter((p) => p.mood === f.key).length;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setStyleFilter(f.key)}
                        className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition whitespace-nowrap ${
                          active
                            ? 'bg-[#e2c278]/18 text-[#f3dfb0] ring-1 ring-[#e2c278]/40'
                            : 'text-zinc-400 hover:bg-white/6 hover:text-zinc-200'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span className="font-mono text-[9.5px] opacity-70 tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                  {state.styleChanges > 0 && (
                    <span className="hidden shrink-0 items-center gap-1 pr-2 text-[10.5px] font-bold text-emerald-300 md:inline-flex whitespace-nowrap">
                      <span>· ✓ {state.styleChanges}</span>
                      <span className="font-medium text-zinc-400">
                        ({formatPresetTransition(initialPresetLabel, activePresetLabel)})
                      </span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchPreset(nextSmartPresetKey)}
                  data-testid="challenge-next-style-btn"
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 text-[11px] font-bold text-zinc-100 transition hover:border-[#e2c278]/50 hover:text-[#f3dfb0] whitespace-nowrap"
                >
                  <Shuffle className="h-3 w-3 text-[#e2c278]" aria-hidden="true" />
                  <span>جرّب التالي</span>
                </button>
              </div>

              {/* Single-row crisp scrollable style chips (NEVER truncates with ...) */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {filteredPresets.map(({ key, value: preset, recommended, shortTitle, shortUse }) => {
                  const isSelected = activePreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSwitchPreset(key)}
                      title={shortUse}
                      className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1 text-right transition whitespace-nowrap ${
                        isSelected
                          ? 'border-[#e2c278] bg-[#e2c278]/16 text-white shadow-[0_0_0_1px_rgba(226,194,120,0.28)]'
                          : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]'
                      }`}
                    >
                      <span
                        className="inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border border-white/20"
                        style={{ backgroundColor: preset?.colors?.bg || '#111' }}
                        aria-hidden="true"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: preset?.colors?.accent || '#e2c278' }}
                        />
                      </span>
                      <span className="text-[11.5px] font-bold">{shortTitle}</span>
                      {recommended && (
                        <Sparkles
                          className={`h-3 w-3 shrink-0 ${
                            isSelected ? 'text-[#f3dfb0]' : 'text-[#e2c278]/85'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stage 3: 1-Tap Quick-Try Price Proof + View Live Menu */}
          {state.stage === 'menu' && onQuickEditPrice && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-[11px] text-zinc-300">
                {goalDone && state.lastModifiedDetail
                  ? `تم التحديث: ${state.lastModifiedItemName} (${state.lastModifiedDetail})`
                  : 'عايز تشوف النتيجة فوراً من غير كتابة؟'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {onInspectMenuLive && (
                  <button
                    type="button"
                    onClick={onInspectMenuLive}
                    className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.04] px-3 text-[11px] font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    <span>شوف المنيو والإضافات</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onQuickEditPrice}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2c278]/45 bg-[#e2c278]/12 px-3 text-[11px] font-bold text-[#e2c278] transition hover:bg-[#e2c278]/20"
                >
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {firstEditableItemName
                      ? `جرّب +10 ج على «${firstEditableItemName}»`
                      : 'جرّب تعديل سريع للسعر'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {state.stage !== 'hero' ? (
                <button
                  type="button"
                  onClick={() =>
                    onGoToStage(
                      state.stage === 'style'
                        ? 'hero'
                        : state.stage === 'menu'
                          ? 'style'
                          : 'menu'
                    )
                  }
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border border-white/10 px-3 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>رجوع</span>
                </button>
              ) : (
                <>
                  {onTestCustomerOrder && (
                    <button
                      type="button"
                      onClick={onTestCustomerOrder}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="sm:hidden">جرّب الإضافات</span>
                      <span className="hidden sm:inline">{vocab.testFlowBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onScrollToMenu}
                    className="hidden min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 px-3 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white sm:inline-flex"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{vocab.viewCatalogBtn}</span>
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onGoToStage(
                  state.stage === 'hero'
                    ? 'style'
                    : state.stage === 'style'
                      ? 'menu'
                      : state.stage === 'menu'
                        ? 'qr'
                        : 'victory'
                )
              }
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
                canHighlightNext
                  ? CHAMPAGNE_BTN_CLASS
                  : 'border border-[#e2c278]/40 bg-[#e2c278]/12 text-[#e2c278] hover:bg-[#e2c278]/20'
              }`}
            >
              <span>
                {state.stage === 'hero'
                  ? 'بدّل الستايل'
                  : state.stage === 'style'
                    ? vocab.nextToMenuBtn
                    : state.stage === 'menu'
                      ? 'جهّز كود QR'
                      : 'شوف نتيجتي'}
              </span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
