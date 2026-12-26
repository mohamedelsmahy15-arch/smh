import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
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
  onAcceptChallenge: (customBrandName?: string) => void;
  onDismissWelcome: () => void;
  onCloseChallenge: () => void;
  onToggleMinimize: () => void;
  onGoToStage: (stage: ChallengeStageId) => void;
  onSwitchPreset: (preset: string) => void;
  onQuickEditPrice?: () => void;
  onTestCustomerOrder?: () => void;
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
  onAcceptChallenge,
  onDismissWelcome,
  onCloseChallenge,
  onToggleMinimize,
  onGoToStage,
  onSwitchPreset,
  onQuickEditPrice,
  onTestCustomerOrder,
  onScrollToMenu,
  onSwitchSample,
  onDownloadConfig,
  onRestartChallenge,
  onFinishAndViewSite,
}: OwnerChallengeGuideProps) {
  const [brandInput, setBrandInput] = useState(state.customBrandName || '');
  const [showRequestBrief, setShowRequestBrief] = useState(initialShowRequest);
  const [requestNote, setRequestNote] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const isDialogOpen = welcomeOpen || (state.accepted && state.stage === 'victory');

  useEffect(() => {
    setBrandInput(state.customBrandName || '');
  }, [activeSample, state.customBrandName]);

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
  const livePreviewName = brandInput.trim() || baseShopName;
  const shopName = state.customBrandName || baseShopName;
  const vocab = getChallengeVocabulary(config.business.businessType, config.business.mode);
  const heroImage = config.hero?.image || '';
  const presetEntries = Object.entries(config.theme?.presets || {});
  const initialPresetLabel =
    config.theme?.presets?.[state.initialPreset]?.label || state.initialPreset;
  const activePresetLabel = config.theme?.presets?.[activePreset]?.label || activePreset;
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-bold tracking-wider text-zinc-100 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e2c278]" aria-hidden="true" />
                SMH Live Preview
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#e2c278] uppercase">
                {brandInput.trim() ? 'اسم نشاطك الحي' : config.business.latinName}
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
                {vocab.welcomeHint}
              </p>

              <h2
                id="challenge-welcome-title"
                className="mt-1.5 text-xl font-extrabold leading-snug tracking-tight text-white sm:text-[1.65rem]"
                style={{ textWrap: 'balance' }}
              >
                جرّب «{livePreviewName}» كأنه موقعك الحقيقي.
              </h2>

              {/* Niche Quick-Picker */}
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

              {/* Optional Personal Brand Name Input (Endowment Effect!) */}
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
                onClick={() => onAcceptChallenge(brandInput.trim())}
                className={`inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold transition ${CHAMPAGNE_BTN_CLASS}`}
              >
                <span>{brandInput.trim() ? `ابدأ على «${brandInput.trim()}»` : 'اقبل التحدي وابدأ'}</span>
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
      templateName: activeCatalogMeta?.name || baseShopName,
      businessType: config.business.businessType,
      customBrandName: state.customBrandName,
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

              {/* Primary Conversion Bridge to SMH */}
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowRequestBrief(true)}
                  className={`inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-extrabold transition ${CHAMPAGNE_BTN_CLASS}`}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>حوّل التصميم ده لموقع حقيقي من SMH</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={onFinishAndViewSite}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-4 text-xs font-bold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.08]"
                  >
                    <Eye className="h-4 w-4 text-[#e2c278]" aria-hidden="true" />
                    <span>شوف موقعك بالتعديلات</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDownloadConfig}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-4 text-xs font-bold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.08]"
                  >
                    <Download className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    <span>تحميل config.json</span>
                  </button>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                هذه معاينة محلية على جهازك — عند التنفيذ الفعلي مع SMH يتم ربط دومين خاص وبياناتك وصورك الحقيقية ورقم واتساب مطعمك.
              </p>

              {/* Switch to another shop demo */}
              {otherShops.length > 0 && (
                <div className="mt-5 border-t border-white/8 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-zinc-400">
                      جرّب التحدي على مجال تاني:
                    </span>
                    <button
                      type="button"
                      onClick={onRestartChallenge}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-zinc-400 transition hover:text-[#e2c278]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>إعادة التجربة</span>
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {otherShops.map((shop) => (
                      <button
                        key={shop.key}
                        type="button"
                        onClick={() => onSwitchSample(shop.key)}
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-zinc-200 transition hover:border-[#e2c278]/50 hover:text-white"
                      >
                        <Store className="h-3.5 w-3.5 text-[#e2c278]" aria-hidden="true" />
                        <span>{shop.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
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

  // 4) Minimal Docked Interactive Host Bar (Steps 1–4)
  const canHighlightNext = state.stage === 'hero' || goalDone;
  const activeStepPercent = Math.min(100, Math.round((stageDef.stepNumber / 4) * 100));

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
            : 'bottom-[4.5rem] md:bottom-4'
      }`}
    >
      <div
        className="overflow-hidden rounded-[22px] border border-white/14"
        style={SURFACE_STYLE}
      >
        {/* Ultra-thin Progress Hairline */}
        <div className="h-[2px] w-full bg-white/8">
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
                      ? 'bg-white/10 text-white'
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
                  <span className="hidden sm:inline">{stepLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onToggleMinimize}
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

        {/* Calm Editorial Copy */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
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
              <p className="mt-1 text-sm font-semibold leading-snug text-white">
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

          {/* Stage 2: Realistic Swatch Cards for Instant Theme Preview */}
          {state.stage === 'style' && presetEntries.length > 0 && (
            <div className="mt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {presetEntries.map(([key, preset]) => {
                  const isSelected = activePreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSwitchPreset(key)}
                      className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition whitespace-nowrap ${
                        isSelected
                          ? 'border-[#e2c278] bg-[#e2c278]/14 text-white'
                          : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-md border border-white/20"
                        style={{ backgroundColor: preset?.colors?.bg || '#111' }}
                        aria-hidden="true"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: preset?.colors?.accent || '#e2c278' }}
                        />
                      </span>
                      <span>{preset?.label || key}</span>
                    </button>
                  );
                })}
              </div>
              {state.styleChanges > 0 && (
                <p className="mt-2 text-[11px] font-medium text-zinc-400">
                  التغيير الحي:{' '}
                  <span className="font-semibold text-zinc-200">
                    {formatPresetTransition(initialPresetLabel, activePresetLabel)}
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Stage 3: 1-Tap Quick-Try Price Proof */}
          {state.stage === 'menu' && onQuickEditPrice && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-[11px] text-zinc-300">
                {goalDone && state.lastModifiedDetail
                  ? `تم التحديث: ${state.lastModifiedItemName} (${state.lastModifiedDetail})`
                  : 'عايز تشوف النتيجة فوراً من غير كتابة؟'}
              </span>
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
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{vocab.testFlowBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onScrollToMenu}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 px-3 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white"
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
