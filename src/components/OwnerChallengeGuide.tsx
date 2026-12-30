import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Eye,
  ImagePlus,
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
  Star,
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
  getFirstStyleForFilter,
  getFoodMoodFitHint,
  getLogoSurfaceFitHint,
  getNextUnseenStyleStep,
  getPresetShortTitle,
  getStyleFilterCounts,
  orderPresetEntries,
  type SmhStyleFilter,
} from '../config/smhStyleMeta';
import {
  analyzeLogoDataUrl,
  type LogoPalette,
} from '../utils/smhLogoTheme';
import { DEMO_CATEGORIES, type HeroDemoCategoryKey } from '../data/smhDemoMenuData';
import { BrandLogoMark } from './BrandLogoMark';

const MAX_LOGO_BYTES = 4 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

function parsePriceTransitionDetail(detail?: string | null): { before: string; after: string } | null {
  const raw = (detail || '').trim();
  if (!raw || !raw.includes('←')) return null;
  const parts = raw.split('←').map((p) => p.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { before: parts[0], after: parts[1] };
}

export interface ChallengeLogoPayload {
  dataUrl: string | null;
  palette: LogoPalette | null;
}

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
  logoPalette?: LogoPalette | null;
  hasUserIdentity?: boolean;
  onAcceptChallenge: (customBrandName?: string, logoPayload?: ChallengeLogoPayload) => void;
  onOpenIdentityEditor?: () => void;
  onDismissWelcome: () => void;
  onCloseChallenge: () => void;
  onToggleMinimize: () => void;
  onGoToStage: (stage: ChallengeStageId) => void;
  onSwitchPreset: (preset: string) => void;
  seenPresetKeys?: string[];
  favoritePresetKeys?: string[];
  onToggleFavoritePreset?: (preset: string) => void;
  onResetSeenPresets?: () => void;
  onQuickEditPrice?: () => void;
  onTestCustomerOrder?: () => void;
  onInspectMenuLive?: () => void;
  onScrollToMenu: () => void;
  onSwitchSample: (sample: SampleKey) => void;
  activeSpecialty?: HeroDemoCategoryKey | null;
  selectedSpecialties?: HeroDemoCategoryKey[];
  onSelectSpecialty?: (specialty: HeroDemoCategoryKey) => void;
  onDownloadConfig: () => void;
  onRestartChallenge: () => void;
  onFinishAndViewSite: () => void;
}

const SURFACE_STYLE = {
  backgroundColor: '#0d1016',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 28px 80px rgba(0, 0, 0, 0.68)',
};

const CHAMPAGNE_BTN_CLASS =
  'bg-[#e2c278] text-[#111214] shadow-[0_6px_24px_rgba(226,194,120,0.22)] hover:bg-[#ecd08b] active:scale-[0.985]';

const OTHER_NICHE_SAMPLES: Array<{ key: SampleKey; label: string }> = [
  { key: 'clinic', label: 'عيادة' },
  { key: 'fashion', label: 'ملابس' },
];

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
  logoPalette = null,
  hasUserIdentity = false,
  onAcceptChallenge,
  onOpenIdentityEditor,
  onDismissWelcome,
  onCloseChallenge,
  onToggleMinimize,
  onGoToStage,
  onSwitchPreset,
  seenPresetKeys = [],
  favoritePresetKeys = [],
  onToggleFavoritePreset,
  onResetSeenPresets,
  onQuickEditPrice,
  onTestCustomerOrder,
  onInspectMenuLive,
  onScrollToMenu,
  onSwitchSample,
  activeSpecialty = null,
  selectedSpecialties,
  onSelectSpecialty,
  onDownloadConfig,
  onRestartChallenge,
  onFinishAndViewSite,
}: OwnerChallengeGuideProps) {
  const [brandInput, setBrandInput] = useState(state.customBrandName || presetBrandName || '');
  const [editingBrandInWelcome, setEditingBrandInWelcome] = useState(false);
  const [showOtherNiches, setShowOtherNiches] = useState(
    activeSample === 'clinic' || activeSample === 'fashion'
  );
  const [logoDraft, setLogoDraft] = useState<string | null>(config.business.logo || null);
  const [logoDraftPalette, setLogoDraftPalette] = useState<LogoPalette | null>(logoPalette);
  const [logoDraftDirty, setLogoDraftDirty] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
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
    setLogoError(null);
    if (welcomeOpen) {
      setLogoDraft(config.business.logo || null);
      setLogoDraftPalette(logoPalette);
      setLogoDraftDirty(false);
      if (activeSample === 'clinic' || activeSample === 'fashion') {
        setShowOtherNiches(true);
      }
    }
  }, [welcomeOpen, state.stage]);

  // Preserve typed brand name when switching specialty inside the Welcome Sheet
  useEffect(() => {
    if (welcomeOpen) return;
    setBrandInput(state.customBrandName || presetBrandName || '');
  }, [welcomeOpen, state.customBrandName, presetBrandName]);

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
  const typedBrand = brandInput.trim();
  const hasAnyLiveIdentity = Boolean(typedBrand || logoDraft || hasPrefilledBrand);
  const livePreviewName = typedBrand || resolvedPresetBrand || baseShopName;
  const shopName = state.customBrandName || resolvedPresetBrand || baseShopName;
  const priceTransition = parsePriceTransitionDetail(state.lastModifiedDetail);
  const vocab = getChallengeVocabulary(config.business.businessType, config.business.mode);
  const heroImage = config.hero?.image || '';

  const handleWelcomeLogoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError('ارفع صورة بصيغة PNG أو JPG أو WebP أو SVG.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('اختار صورة أصغر من 4 ميجا.');
      return;
    }
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      setLogoDraft(dataUrl);
      setLogoDraftDirty(true);
      analyzeLogoDataUrl(dataUrl).then((palette) => {
        setLogoDraftPalette(palette);
      });
    };
    reader.readAsDataURL(file);
  };

  const handleClearWelcomeLogo = () => {
    setLogoDraft(null);
    setLogoDraftPalette(null);
    setLogoDraftDirty(true);
    setLogoError(null);
  };

  const submitWelcomeIdentity = () => {
    const finalName = typedBrand || resolvedPresetBrand || undefined;
    const payload: ChallengeLogoPayload | undefined = logoDraftDirty
      ? { dataUrl: logoDraft, palette: logoDraftPalette }
      : undefined;
    onAcceptChallenge(finalName, payload);
  };

  const orderedPresets = useMemo(
    () =>
      orderPresetEntries(
        Object.entries(config.theme?.presets || {}),
        config.business.businessType
      ),
    [config.theme?.presets, config.business.businessType]
  );
  const styleFilterCounts = useMemo(
    () => getStyleFilterCounts(orderedPresets),
    [orderedPresets]
  );
  const filteredPresets = useMemo(
    () => filterOrderedPresetsByMood(orderedPresets, styleFilter),
    [orderedPresets, styleFilter]
  );
  const seenPresetSet = useMemo(() => {
    const set = new Set(seenPresetKeys);
    if (activePreset) set.add(activePreset);
    return set;
  }, [seenPresetKeys, activePreset]);
  const seenPresetCount = useMemo(
    () => orderedPresets.filter((p) => seenPresetSet.has(p.key)).length,
    [orderedPresets, seenPresetSet]
  );
  const nextStyleStep = useMemo(
    () => getNextUnseenStyleStep(orderedPresets, styleFilter, activePreset, seenPresetSet),
    [orderedPresets, styleFilter, activePreset, seenPresetSet]
  );
  const allStylesSeen = orderedPresets.length > 0 && seenPresetCount >= orderedPresets.length;
  const isCurrentFavorite = favoritePresetKeys.includes(activePreset);
  const foodMoodHint = getFoodMoodFitHint(config.business.businessType, activePreset);
  const logoSurfaceHint = getLogoSurfaceFitHint(
    config.business.logoSurface,
    config.theme?.presets?.[activePreset]?.mode || 'dark',
    Boolean(config.business.logo)
  );

  const handleChallengeStyleTabClick = (nextFilter: SmhStyleFilter) => {
    setStyleFilter(nextFilter);
    const targetKey = getFirstStyleForFilter(orderedPresets, nextFilter, seenPresetSet);
    if (targetKey && targetKey !== activePreset) {
      onSwitchPreset(targetKey);
    }
  };

  const handleChallengeNextStyle = () => {
    if (nextStyleStep.completedAll) {
      onResetSeenPresets?.();
      setStyleFilter('recommended');
      const firstRec = orderedPresets.find((p) => p.key !== activePreset)?.key;
      if (firstRec) onSwitchPreset(firstRec);
      return;
    }
    if (nextStyleStep.suggestedFilter !== styleFilter) {
      setStyleFilter(nextStyleStep.suggestedFilter);
    }
    onSwitchPreset(nextStyleStep.key);
  };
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
          className="relative grid max-h-[94vh] w-full max-w-[840px] overflow-y-auto rounded-[28px] border border-white/12 md:grid-cols-12 md:overflow-hidden"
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
          <div className="relative flex min-h-[136px] flex-col justify-between overflow-hidden bg-zinc-900 p-4 sm:p-5 md:col-span-5 md:min-h-full">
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
              <span
                data-testid="challenge-welcome-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-bold text-zinc-100"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      logoDraftPalette?.accent || (hasAnyLiveIdentity ? '#34d399' : '#e2c278'),
                  }}
                  aria-hidden="true"
                />
                {hasAnyLiveIdentity
                  ? 'معاينة حيّة بهويتك'
                  : 'نموذج تجريبي — اكتب اسمك وشوفه مكانه'}
              </span>
            </div>

            <div className="relative z-10 mt-5">
              {logoDraft ? (
                <div className="mb-2.5 flex flex-col items-start gap-1.5" data-testid="challenge-welcome-logo-preview">
                  <BrandLogoMark
                    src={logoDraft}
                    alt={livePreviewName}
                    surface={logoDraftPalette?.logoSurface || config.business.logoSurface}
                    backdropMode="dark"
                    size="footer"
                  />
                  <p className="font-display text-lg font-bold leading-snug text-white" data-testid="challenge-welcome-brand-name">
                    {livePreviewName}
                  </p>
                  <span
                    className="text-[10px] font-semibold tracking-[0.14em]"
                    style={{ color: logoDraftPalette?.accent || '#e2c278' }}
                  >
                    جاهزة للتجربة بهويتك فوراً
                  </span>
                </div>
              ) : (
                <>
                  <p
                    className="text-[10px] font-semibold tracking-[0.14em]"
                    style={{ color: logoDraftPalette?.accent || '#e2c278' }}
                  >
                    {hasAnyLiveIdentity ? 'جاهزة للتجربة بهويتك فوراً' : config.business.latinName}
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-bold leading-snug text-white" data-testid="challenge-welcome-brand-name">
                    {livePreviewName}
                  </p>
                </>
              )}
              <p className="mt-1 text-xs text-zinc-300">
                {config.business.businessType} · {config.business.city}
              </p>
            </div>
          </div>

          {/* Left Calm Editorial Pane */}
          <div className="flex flex-col justify-between p-4 sm:p-7 md:col-span-7">
            <div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleWelcomeLogoSelect}
                className="hidden"
                data-testid="challenge-logo-input"
              />

              <p className="text-[11px] font-semibold tracking-wide text-[#e2c278]">
                {hasPrefilledBrand ? 'هويتك جاهزة — عدّل أو ادخل فوراً' : '10 ثواني وتشوفه باسمك · مجاناً'}
              </p>

              <h2
                id="challenge-welcome-title"
                className="mt-1.5 text-xl font-extrabold leading-snug tracking-tight text-white sm:text-[1.6rem]"
                style={{ textWrap: 'balance' }}
              >
                {hasPrefilledBrand
                  ? `كل بيانات «${livePreviewName}» جاهزة — كمّل جولتك!`
                  : typedBrand
                    ? `ده شكل موقع «${typedBrand}» قدامك!`
                    : 'ثواني بس وتفتح المعاينة باسم مطعمك.'}
              </h2>

              {hasPrefilledBrand ? (
                /* Locked Pride Summary Card — Quick Edit for Name OR Logo */
                <div className="mt-4 rounded-2xl border border-[#e2c278]/30 bg-[#e2c278]/[0.07] p-3.5">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setEditingBrandInWelcome(true)}
                        title="اضغط لتعديل الاسم"
                        className="flex cursor-pointer items-center gap-1.5 text-right text-xs font-bold text-[#f3dfb0] transition hover:text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e2c278]" aria-hidden="true" />
                        <span className="truncate underline decoration-[#e2c278]/40 underline-offset-4">
                          {livePreviewName}
                        </span>
                      </button>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                        {config.business.businessType} · {config.business.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingBrandInWelcome((v) => !v)}
                      className="shrink-0 cursor-pointer rounded-lg border border-white/14 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#e2c278]/50 hover:text-white"
                    >
                      {editingBrandInWelcome ? 'إخفاء' : 'تعديل الاسم أو اللوجو'}
                    </button>
                  </div>

                  {editingBrandInWelcome && (
                    <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
                      <div>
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
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/16 bg-white/[0.05] px-3 text-xs font-bold text-zinc-100 transition hover:border-[#e2c278]/60 hover:text-white"
                        >
                          <ImagePlus className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
                          <span>{logoDraft ? 'تغيير اللوجو' : 'ارفع اللوجو (اختياري)'}</span>
                        </button>
                        {logoDraft && (
                          <button
                            type="button"
                            onClick={handleClearWelcomeLogo}
                            className="inline-flex min-h-[38px] cursor-pointer items-center rounded-xl border border-white/10 px-2.5 text-[11px] font-semibold text-zinc-400 hover:border-rose-400/50 hover:text-rose-200"
                          >
                            إزالة اللوجو
                          </button>
                        )}
                      </div>
                      {logoError && (
                        <p className="text-[11px] font-semibold text-rose-300">{logoError}</p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Niche Quick-Picker — Exact 8 Food & Beverage Specialties matching Hero */}
                  <div className="mt-3.5">
                    <p className="text-[11px] font-semibold text-zinc-400">اختار تخصص مطعمك أو كافيهك:</p>
                    <div
                      className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                      data-testid="challenge-specialty-grid"
                    >
                      {DEMO_CATEGORIES.map((cat) => {
                        const active =
                          selectedSpecialties && selectedSpecialties.length > 0
                            ? selectedSpecialties.includes(cat.key)
                            : activeSpecialty
                              ? activeSpecialty === cat.key
                              : activeSample === cat.previewSample &&
                                (cat.key === 'waqid' ||
                                  cat.key === 'seafood' ||
                                  cat.key === 'cafe' ||
                                  cat.key === 'gelato');
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => {
                              if (onSelectSpecialty) {
                                onSelectSpecialty(cat.key);
                              } else {
                                onSwitchSample(cat.previewSample);
                              }
                            }}
                            className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-xl border px-2 text-[10.5px] font-bold transition ${
                              active
                                ? 'border-[#e2c278] bg-[#e2c278]/16 text-[#f3dfb0]'
                                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            {cat.label.ar}
                          </button>
                        );
                      })}
                    </div>

                    {/* Subtle collapsed placement for non-food verticals (Clinic / Fashion) */}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="challenge-other-niches-toggle"
                        aria-expanded={showOtherNiches}
                        onClick={() => setShowOtherNiches((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-semibold text-zinc-400 underline-offset-4 transition hover:text-[#e2c278] hover:underline"
                      >
                        <span>نشاطك مش مطعم أو كافيه؟ (عيادة / ملابس)</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${showOtherNiches ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      {showOtherNiches && (
                        <div className="flex items-center gap-1.5" data-testid="challenge-other-niches-row">
                          {OTHER_NICHE_SAMPLES.map((item) => {
                            const active = activeSample === item.key && !activeSpecialty;
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => onSwitchSample(item.key)}
                                className={`min-h-[28px] cursor-pointer rounded-lg border px-2.5 text-[10.5px] font-bold transition ${
                                  active
                                    ? 'border-[#e2c278] bg-[#e2c278]/15 text-[#f3dfb0]'
                                    : 'border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Single Brand Name Input + Optional Client-Side Logo Upload */}
                  <div className="mt-4 space-y-2.5">
                    <div>
                      <label
                        htmlFor="challenge-brand-input"
                        className="block text-[11px] font-semibold text-zinc-300"
                      >
                        اكتب اسم مطعمك أو مكانك{' '}
                        <span className="font-normal text-zinc-500">(يظهر فوراً قدامك)</span>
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

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="challenge-logo-btn"
                        onClick={() => logoInputRef.current?.click()}
                        className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#e2c278]/45 bg-[#e2c278]/[0.06] px-3.5 text-xs font-bold text-[#f3dfb0] transition hover:border-[#e2c278] hover:bg-[#e2c278]/[0.12] ${
                          logoDraft ? 'flex-1 sm:flex-none' : 'w-full'
                        }`}
                      >
                        <ImagePlus className="h-4 w-4 shrink-0 text-[#e2c278]" aria-hidden="true" />
                        <span>{logoDraft ? 'تغيير اللوجو' : 'ارفع اللوجو (اختياري)'}</span>
                      </button>

                      {logoDraft && (
                        <button
                          type="button"
                          onClick={handleClearWelcomeLogo}
                          className="inline-flex min-h-[42px] cursor-pointer items-center rounded-xl border border-white/12 px-3 text-[11px] font-semibold text-zinc-400 transition hover:border-rose-400/50 hover:text-rose-200"
                        >
                          إزالة
                        </button>
                      )}

                      {logoDraftPalette && (
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold text-zinc-100"
                          style={{
                            borderColor: `${logoDraftPalette.accent}66`,
                            backgroundColor: `${logoDraftPalette.accent}1f`,
                          }}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/30"
                            style={{ backgroundColor: logoDraftPalette.accent }}
                            aria-hidden="true"
                          />
                          <span>سحبنا ألوان اللوجو · {logoDraftPalette.colorNameAr}</span>
                        </span>
                      )}
                    </div>

                    {logoError ? (
                      <p className="text-[11px] font-semibold text-rose-300">{logoError}</p>
                    ) : (
                      <p className="text-[10.5px] text-zinc-500">
                        اللوجو بيفضل على جهازك فقط — لا يُرفع لأي سيرفر.
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Compact single-line journey summary (keeps focus on choosing niche + brand + opening live site) */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-white/8 py-2.5 text-[11px] font-semibold text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#e2c278]" aria-hidden="true" />
                <span>تبديل الستايل</span>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <span>تعديل سعر</span>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <span>كود QR</span>
                <span className="text-[#e2c278]">— في دقيقة واحدة</span>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col gap-1.5 sm:mt-5 sm:gap-2">
              <button
                type="button"
                data-testid="challenge-welcome-submit"
                onClick={submitWelcomeIdentity}
                className={`inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold transition ${CHAMPAGNE_BTN_CLASS}`}
              >
                <span>
                  {typedBrand
                    ? `افتح موقع «${typedBrand}» دلوقتي`
                    : logoDraft && logoDraftDirty
                      ? 'افتح موقعك باللوجو دلوقتي'
                      : hasPrefilledBrand
                        ? `كمّل على «${livePreviewName}»`
                        : 'ابدأ الجولة على النموذج ده'}
                </span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onDismissWelcome}
                className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-xl text-xs font-semibold text-zinc-400 transition hover:text-white"
              >
                أو ادخل تصفّح بنموذج جاهز دلوقتي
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
                {!hasUserIdentity && onOpenIdentityEditor && (
                  <button
                    type="button"
                    onClick={onOpenIdentityEditor}
                    className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#e2c278]/45 bg-[#e2c278]/[0.06] px-4 text-xs font-bold text-[#f3dfb0] transition hover:border-[#e2c278] hover:bg-[#e2c278]/[0.12]"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
                    <span>حط اسم مطعمك ولوجوك قبل ما تبعت الطلب</span>
                  </button>
                )}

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
                  <span>خيارات إضافية (إعادة الجولة أو حفظ تعديلاتك)</span>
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
                        <span>احفظ نسخة من تعديلاتك</span>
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
                {goalDone && state.stage === 'menu' && priceTransition ? (
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-white sm:text-xs">
                    <span className="truncate hidden sm:inline">«{state.lastModifiedItemName || 'الصنف'}»</span>
                    <span className="text-zinc-400 line-through tabular-nums">{priceTransition.before}</span>
                    <span className="text-emerald-400" aria-hidden="true">←</span>
                    <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300 tabular-nums">
                      {priceTransition.after}
                    </span>
                  </div>
                ) : (
                  <p className="truncate text-[11px] font-bold text-white sm:text-xs">
                    {goalDone && state.stage !== 'hero'
                      ? state.stage === 'menu'
                        ? state.lastModifiedDetail
                          ? (
                              <>
                                <span className="sm:hidden">اتطبّق ✓</span>
                                <span className="hidden sm:inline">
                                  اتعدّل «{state.lastModifiedItemName || 'الصنف'}» ({state.lastModifiedDetail}) ✓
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
                )}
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
                  data-testid="hub-slim-see-price-btn"
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/30 whitespace-nowrap"
                >
                  <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>شوف السعر</span>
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
              {!hasUserIdentity && onOpenIdentityEditor ? (
                <button
                  type="button"
                  onClick={onOpenIdentityEditor}
                  data-testid="challenge-mobile-customize-identity-btn"
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#e2c278]/45 bg-[#e2c278]/14 px-2.5 text-[11px] font-bold text-[#f3dfb0]"
                >
                  <ImagePlus className="h-3 w-3 shrink-0 text-[#e2c278]" aria-hidden="true" />
                  <span>اسمك ولوجوك</span>
                </button>
              ) : onTestCustomerOrder ? (
                <button
                  type="button"
                  onClick={onTestCustomerOrder}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/14 px-2.5 text-[11px] font-bold text-emerald-300"
                >
                  <ShoppingBag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>جرّب الإضافات</span>
                </button>
              ) : null}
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
            {!hasUserIdentity && onOpenIdentityEditor && (
              <button
                type="button"
                onClick={onOpenIdentityEditor}
                data-testid="challenge-customize-identity-btn"
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#e2c278]/40 bg-[#e2c278]/12 px-2 text-[10.5px] font-bold text-[#f3dfb0] transition hover:bg-[#e2c278]/22 whitespace-nowrap"
              >
                <ImagePlus className="h-3 w-3 shrink-0 text-[#e2c278]" aria-hidden="true" />
                <span>خصّص باسمك ولوجوك</span>
              </button>
            )}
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

          {/* Stage 2: Zero-Repetition Smart Style Discovery Bar */}
          {state.stage === 'style' && orderedPresets.length > 0 && (
            <div data-testid="challenge-style-switcher">
              {/* Filter Tabs + Honest Seen Progress + Non-Repeating Next Button */}
              <div className="flex items-center justify-between gap-2 pb-1.5">
                <div className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto">
                  {SMH_STYLE_FILTER_TABS.map((f) => {
                    const active = styleFilter === f.key;
                    const count = styleFilterCounts[f.key];
                    if (f.key !== 'all' && f.key !== 'recommended' && count === 0) return null;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => handleChallengeStyleTabClick(f.key)}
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
                  <span
                    data-testid="challenge-style-progress"
                    className="hidden shrink-0 items-center gap-1 pr-2 text-[10.5px] font-semibold text-zinc-400 md:inline-flex whitespace-nowrap tabular-nums"
                  >
                    <span aria-hidden="true">·</span>
                    <span className={allStylesSeen ? 'text-emerald-300 font-bold' : 'text-zinc-300'}>
                      {allStylesSeen
                        ? `شوفت الكل (${orderedPresets.length})`
                        : `شوفت ${seenPresetCount} من ${orderedPresets.length}`}
                    </span>
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {onToggleFavoritePreset && (
                    <button
                      type="button"
                      onClick={() => onToggleFavoritePreset(activePreset)}
                      data-testid="challenge-fav-style-btn"
                      aria-pressed={isCurrentFavorite}
                      aria-label={isCurrentFavorite ? 'إزالة الستايل من المفضلة' : 'حفظ الستايل في المفضلة'}
                      className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition whitespace-nowrap ${
                        isCurrentFavorite
                          ? 'border-[#e2c278]/55 bg-[#e2c278]/18 text-[#f3dfb0]'
                          : 'border-white/12 bg-white/[0.04] text-zinc-300 hover:border-[#e2c278]/40 hover:text-white'
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 shrink-0 ${isCurrentFavorite ? 'fill-[#e2c278] text-[#e2c278]' : ''}`}
                        aria-hidden="true"
                      />
                      <span className="hidden sm:inline">
                        {isCurrentFavorite ? 'مفضّل' : 'عاجبني'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleChallengeNextStyle}
                    data-testid="challenge-next-style-btn"
                    className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition whitespace-nowrap ${
                      allStylesSeen
                        ? 'border-emerald-500/40 bg-emerald-500/14 text-emerald-300 hover:bg-emerald-500/22'
                        : 'border-white/15 bg-white/[0.06] text-zinc-100 hover:border-[#e2c278]/50 hover:text-[#f3dfb0]'
                    }`}
                  >
                    {allStylesSeen ? (
                      <>
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>إعادة الجولة</span>
                      </>
                    ) : (
                      <>
                        <Shuffle className="h-3 w-3 text-[#e2c278]" aria-hidden="true" />
                        <span>التالي (جديد)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Single-row crisp scrollable style chips (NEVER truncates with ...) */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {filteredPresets.map(({ key, value: preset, recommended, shortTitle, shortUse }) => {
                  const isSelected = activePreset === key;
                  const isSeen = seenPresetSet.has(key);
                  const isFav = favoritePresetKeys.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSwitchPreset(key)}
                      title={shortUse}
                      className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1 text-right transition whitespace-nowrap ${
                        isSelected
                          ? 'border-[#e2c278] bg-[#e2c278]/16 text-white shadow-[0_0_0_1px_rgba(226,194,120,0.28)]'
                          : isSeen
                            ? 'border-emerald-500/25 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                            : 'border-white/10 bg-white/[0.05] text-zinc-100 hover:border-[#e2c278]/40 hover:bg-white/[0.09]'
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
                      {isFav ? (
                        <Star className="h-3 w-3 shrink-0 fill-[#e2c278] text-[#e2c278]" aria-hidden="true" />
                      ) : isSeen && !isSelected ? (
                        <Check className="h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
                      ) : recommended && !isSeen ? (
                        <Sparkles
                          className="h-3 w-3 shrink-0 text-[#e2c278]/85"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {foodMoodHint && (
                <p
                  data-testid="challenge-food-mood-hint"
                  className="mt-1.5 text-[10.5px] font-medium text-amber-200/90"
                >
                  {foodMoodHint}
                </p>
              )}
              {logoSurfaceHint && (
                <p
                  data-testid="challenge-logo-fit-hint"
                  className="mt-1 text-[10.5px] font-medium text-[#e8d5a8]/90"
                >
                  {logoSurfaceHint}
                </p>
              )}
            </div>
          )}

          {/* Stage 3: 1-Tap Quick-Try Price Proof + Visual Before → After Pill */}
          {state.stage === 'menu' && onQuickEditPrice && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              {goalDone && priceTransition ? (
                <div
                  data-testid="challenge-price-proof-pill"
                  className="flex flex-wrap items-center gap-2 text-xs font-bold"
                >
                  <span className="text-zinc-200">«{state.lastModifiedItemName || 'الصنف'}»:</span>
                  <span className="rounded-md bg-white/8 px-2 py-0.5 text-zinc-400 line-through tabular-nums">
                    {priceTransition.before}
                  </span>
                  <span className="text-emerald-400" aria-hidden="true">←</span>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-300 ring-1 ring-emerald-400/35 tabular-nums">
                    {priceTransition.after}
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-zinc-300">
                  {goalDone && state.lastModifiedDetail
                    ? `تم التحديث: ${state.lastModifiedItemName} (${state.lastModifiedDetail})`
                    : 'عايز تشوف السعر بيتغيّر قدامك في ثانية؟'}
                </span>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                {onInspectMenuLive && (
                  <button
                    type="button"
                    onClick={onInspectMenuLive}
                    className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[11px] font-bold transition ${
                      goalDone
                        ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                        : 'border-white/14 bg-white/[0.04] font-semibold text-zinc-200 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    <span>{goalDone ? 'شوف السعر الجديد في المنيو' : 'شوف المنيو والإضافات'}</span>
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
