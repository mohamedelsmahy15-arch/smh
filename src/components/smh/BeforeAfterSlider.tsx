import { useEffect, useRef, useState } from 'react';
import { Check, MessageCircle, MoveHorizontal, Plus } from 'lucide-react';
import type { SmhLang } from '../../utils/smhSite';

export interface BeforeAfterPhonePreviewData {
  brandName: string;
  dishName: string;
  dishPrice: number;
  dishImage: string;
  logoUrl?: string | null;
}

interface BeforeAfterSliderProps {
  lang: SmhLang;
  beforeLabel: string;
  afterLabel: string;
  hint: string;
  ariaLabel: string;
  beforeImage?: string;
  afterImage?: string;
  afterPreview?: BeforeAfterPhonePreviewData;
  compact?: boolean;
}

const CAPTION_TEXT: Record<SmhLang, { before: string; after: string }> = {
  ar: {
    before: 'قبل: تشتّت في الصور وأسئلة «بكام؟» وانتظار رد… والنتيجة عميل إعلانك يمشي قبل ما يطلب.',
    after: 'بعد: منيوّك شغّال طول اليوم… والطلب يوصلك جاهز ومرتّب على واتساب.',
  },
  en: {
    before: 'Before: Scattered photos, repeat “how much?” DMs, and ad clicks walking away.',
    after: 'After: Clear branded menu open 24/7 turning clicks into organized WhatsApp orders.',
  },
};

export function BeforeAfterSlider({
  lang,
  beforeLabel,
  afterLabel,
  hint,
  ariaLabel,
  beforeImage = '/assets/smh/hero-before.webp',
  afterImage = '/assets/smh/hero-after.webp',
  afterPreview,
  compact = false,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(56);
  const [touched, setTouched] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const touchedRef = useRef(false);
  const posRef = useRef(56);
  const rafRef = useRef(0);
  const timerRef = useRef(0);
  const activeRef = useRef(false);
  const dirRef = useRef(1);

  const stopAuto = () => {
    if (touchedRef.current) return;
    touchedRef.current = true;
    activeRef.current = false;
    setTouched(true);
    window.cancelAnimationFrame(rafRef.current);
    window.clearTimeout(timerRef.current);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!stage || reducedMotion) return;

    const REST = 58;
    const FAR = 18;

    const animateTo = (target: number, duration: number, onDone?: () => void) => {
      window.cancelAnimationFrame(rafRef.current);
      const from = posRef.current;
      const start = performance.now();

      const frame = (now: number) => {
        if (touchedRef.current || !activeRef.current) return;
        const progress = Math.min(1, (now - start) / duration);
        const eased =
          progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const next = from + (target - from) * eased;
        posRef.current = next;
        setPosition(next);
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(frame);
        } else if (onDone) {
          onDone();
        }
      };

      rafRef.current = window.requestAnimationFrame(frame);
    };

    const runLeg = () => {
      if (touchedRef.current || !activeRef.current) return;
      const dest = dirRef.current === 1 ? FAR : REST;
      dirRef.current = 1 - dirRef.current;
      animateTo(dest, 1150, () => {
        if (!touchedRef.current && activeRef.current) {
          timerRef.current = window.setTimeout(runLeg, 700);
        }
      });
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? false;
              if (visible && !touchedRef.current && !activeRef.current) {
                activeRef.current = true;
                timerRef.current = window.setTimeout(runLeg, 650);
              } else if (!visible) {
                activeRef.current = false;
                window.cancelAnimationFrame(rafRef.current);
                window.clearTimeout(timerRef.current);
              }
            },
            { threshold: 0.45 }
          )
        : null;

    observer?.observe(stage);

    /* Subtle desktop 3D tilt + diagonal glare sweep */
    const canHover = !window.matchMedia('(hover: none)').matches;
    const handlePointerMove = (e: PointerEvent) => {
      if (!canHover || e.pointerType !== 'mouse') return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = `perspective(1000px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg)`;
      glareRef.current?.style.setProperty('--gx', '0%');
    };

    const handlePointerLeave = () => {
      stage.style.transform = '';
      glareRef.current?.style.setProperty('--gx', '-100%');
    };

    stage.addEventListener('pointermove', handlePointerMove, { passive: true });
    stage.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      activeRef.current = false;
      observer?.disconnect();
      window.cancelAnimationFrame(rafRef.current);
      window.clearTimeout(timerRef.current);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  const handleChange = (nextVal: number) => {
    stopAuto();
    posRef.current = nextVal;
    setPosition(nextVal);
  };

  const isBefore = position >= 50;
  const hideBeforeTag = position <= 24;
  const hideAfterTag = position >= 76;

  const isAr = lang === 'ar';
  const currency = isAr ? 'ج.م' : 'EGP';

  const renderBeforeMiniUI = () => (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="flex flex-col gap-1.5 rounded-[0.95rem] border border-rose-400/45 bg-[#12161f]/95 p-2 text-start shadow-[0_14px_32px_rgba(0,0,0,0.75)] backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-1 border-b border-white/10 pb-1">
        <span className="h-1 w-6 rounded-full bg-white/25" aria-hidden="true" />
        <span className="text-[8.5px] font-bold text-rose-300">
          {isAr ? 'رسائل متكررة' : 'Repeat DMs'}
        </span>
      </div>
      <div className="space-y-1">
        <p className="rounded-md bg-white/10 px-1.5 py-1 text-[8.5px] font-semibold leading-tight text-white/90">
          {isAr ? 'بكام ده لو سمحت؟' : 'How much is this?'}
        </p>
        <p className="rounded-md bg-white/10 px-1.5 py-1 text-[8.5px] font-semibold leading-tight text-white/90">
          {isAr ? 'التوصيل كام؟' : 'Delivery fee?'}
        </p>
        <p className="rounded-md border border-rose-400/35 bg-rose-500/15 px-1.5 py-1 text-[8.5px] font-bold leading-tight text-rose-200">
          {isAr ? 'محدش ردّ… هشوف غيركم' : 'No reply… leaving'}
        </p>
      </div>
    </div>
  );

  const renderAfterMiniUI = () =>
    afterPreview ? (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex flex-col gap-1.5 rounded-[0.95rem] border border-[#DBA434]/70 bg-[#041229]/96 p-2 text-start shadow-[0_16px_36px_rgba(2,13,30,0.85)] backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-1 border-b border-white/10 pb-1">
          <span className="truncate text-[8.5px] font-extrabold text-[#FCD978]">
            {afterPreview.brandName}
          </span>
          <span className="shrink-0 rounded bg-emerald-500/20 px-1 py-0.5 text-[7.5px] font-bold text-[#4ADE80]">
            24h
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <img
            src={afterPreview.dishImage}
            alt=""
            className="h-9 w-9 shrink-0 rounded-md object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[8.5px] font-bold text-white">{afterPreview.dishName}</p>
            <p className="text-[8.5px] font-extrabold text-[#FCD978] tabular-nums">
              {afterPreview.dishPrice} {currency}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#DBA434] text-[#020D1E]"
          >
            <Plus className="h-3 w-3 stroke-[3]" />
          </span>
        </div>
        <div className="flex items-center justify-center gap-1 rounded-md bg-emerald-500/20 px-1.5 py-1 text-[8px] font-extrabold text-[#4ADE80]">
          <MessageCircle className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{isAr ? 'رسالة واتساب جاهزة' : 'Ready for WhatsApp'}</span>
        </div>
      </div>
    ) : null;

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div
        ref={stageRef}
        className="smh-hero-stage flex w-full flex-1 flex-col"
        data-state={isBefore ? 'before' : 'after'}
      >
        <div
          dir="ltr"
          className={`relative w-full overflow-hidden rounded-[0.85rem] bg-[#081C40] ${
            compact
              ? 'aspect-[16/10] max-h-[380px] sm:aspect-[16/9] sm:max-h-[410px]'
              : 'aspect-[4/3] max-h-[480px] sm:aspect-[16/9]'
          }`}
        >
          {/* Base image: After (SMH organized experience) */}
          <img
            src={afterImage}
            alt={afterLabel}
            className="pointer-events-none h-full w-full select-none object-cover object-[50%_22%]"
            referrerPolicy="no-referrer"
          />

          {/* Real miniature iPhone overlay on AFTER side (bottom-right corner, faces stay 100% clear) */}
          {afterPreview && (
            <div
              className="pointer-events-none absolute bottom-3 right-3 z-[5] hidden w-[148px] sm:block md:w-[162px]"
              data-testid="after-mini-phone"
            >
              <div className="mb-1 flex items-center justify-center">
                <span
                  dir={isAr ? 'rtl' : 'ltr'}
                  className="inline-flex items-center gap-1 rounded-full bg-[#020D1E]/88 px-2 py-0.5 text-[8.5px] font-bold text-[#4ADE80] ring-1 ring-[#4ADE80]/35"
                >
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{isAr ? 'منيو واضح على الموبايل' : 'Clear mobile menu'}</span>
                </span>
              </div>
              {renderAfterMiniUI()}
            </div>
          )}

          {/* Top clipped image: Before (Messy menu / confusion) */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              src={beforeImage}
              alt={beforeLabel}
              className="h-full w-full select-none object-cover object-[50%_26%]"
              referrerPolicy="no-referrer"
            />

            {/* Real miniature chaos phone overlay on BEFORE side (clipped identically with slider!) */}
            <div
              className="pointer-events-none absolute bottom-3 left-3 hidden w-[142px] sm:block md:w-[154px]"
              data-testid="before-mini-phone"
            >
              <div className="mb-1 flex items-center justify-center">
                <span
                  dir={isAr ? 'rtl' : 'ltr'}
                  className="inline-flex items-center gap-1 rounded-full bg-[#020D1E]/88 px-2 py-0.5 text-[8.5px] font-bold text-rose-300 ring-1 ring-rose-400/35"
                >
                  <span>{isAr ? 'تشتّت وضياع عملاء' : 'Lost in DMs'}</span>
                </span>
              </div>
              {renderBeforeMiniUI()}
            </div>
          </div>

          {/* Diagonal glare sweep overlay */}
          <div ref={glareRef} className="smh-hs-glare" aria-hidden="true" />

          {/* Subtle top & bottom gradient scrims for crisp labels */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#020D1E]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#020D1E]/75 to-transparent" />

          {/* Corner status tags fading near slider edges */}
          <span
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-[#020D1E]/82 px-2.5 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm transition-opacity duration-200 ${
              hideBeforeTag ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {lang === 'ar' ? 'قبل' : 'Before'}
          </span>
          <span
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`pointer-events-none absolute right-3 top-3 z-10 rounded-md bg-[#020D1E]/82 px-2.5 py-1 text-[11px] font-bold text-[#FCD978] backdrop-blur-sm transition-opacity duration-200 ${
              hideAfterTag ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {lang === 'ar' ? 'بعد · SMH' : 'After · SMH'}
          </span>

          {/* Divider line & glowing gold handle */}
          <div
            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#DBA434] shadow-[0_0_16px_rgba(252,217,120,0.85)]"
            style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCD978] bg-[#020D1E]/95 text-[#FCD978] shadow-[0_0_24px_rgba(219,164,52,0.55)]">
              <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>

          {/* Native accessible range control overlaid for drag, touch, and keyboard */}
          <input
            type="range"
            min={8}
            max={92}
            step={1}
            value={Math.round(position)}
            onChange={(e) => handleChange(Number(e.target.value))}
            onPointerDown={stopAuto}
            onTouchStart={stopAuto}
            onKeyDown={stopAuto}
            aria-label={ariaLabel}
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      </div>

      {/* Mobile-only side-by-side miniature phones (keeps couple faces 100% clear on narrow screens) */}
      {afterPreview && (
        <div className="grid grid-cols-2 gap-2 sm:hidden" data-testid="mobile-mini-phones">
          <div>
            <p className="mb-1 text-center text-[10px] font-bold text-rose-300">
              {isAr ? 'قبل · تشتّت في الخاص' : 'Before · Lost in DMs'}
            </p>
            {renderBeforeMiniUI()}
          </div>
          <div>
            <p className="mb-1 text-center text-[10px] font-bold text-[#4ADE80]">
              {isAr ? 'بعد · منيو SMH' : 'After · SMH Menu'}
            </p>
            {renderAfterMiniUI()}
          </div>
        </div>
      )}

      {/* Synced caption below stage + gentle drag hint */}
      <div className="flex min-h-[2.4rem] flex-col items-center justify-center gap-0.5 text-center">
        <p
          className={`text-xs font-semibold transition-colors duration-200 ${
            isBefore ? 'text-white/90' : 'text-[#FCD978]'
          }`}
        >
          {isBefore ? CAPTION_TEXT[lang].before : CAPTION_TEXT[lang].after}
        </p>
        {!touched && (
          <p className="text-[11px] text-[#D3D3D3]/65 transition-opacity duration-300">{hint}</p>
        )}
      </div>
    </div>
  );
}
