import { useEffect, useState, type CSSProperties } from 'react';
import { useReveal } from '../hooks/useReveal';

/**
 * Scroll-linked ember-to-gold progress hairline pinned inside the sticky header.
 * Inspired by SVGator's conversion landing page reading progress bar.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
    >
      <div
        className="h-full w-full origin-right will-change-transform"
        style={{
          transform: `scaleX(${progress})`,
          background:
            'linear-gradient(to left, var(--t-accent), var(--t-secondary))',
        }}
      />
    </div>
  );
}

/**
 * Self-drawing Egyptian lantern-flame geometric monogram SVG.
 * Uses pathLength="1" stroke-offset animation so it scales crisply at any size.
 */
export function BrandEmblemFlame({
  className = 'h-6 w-6',
  immediate = false,
}: {
  className?: string;
  immediate?: boolean;
}) {
  const strokeClass = immediate ? 'svg-draw-immediate' : 'svg-draw-path';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={`anim-flame shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Subtle geometric arch halo */}
      <path
        d="M18 3C11 9.5 6 15.8 6 22.5C6 29 11.4 33 18 33C24.6 33 30 29 30 22.5C30 15.8 25 9.5 18 3Z"
        pathLength={1}
        stroke="var(--t-accent)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={strokeClass}
      />
      {/* Inner calligraphic ember core */}
      <path
        d="M18 11.5C15 15.4 12.6 18.8 12.6 22.6C12.6 26.2 15 28.8 18 28.8C21 28.8 23.4 26.2 23.4 22.6C23.4 19.6 21.8 17 20.1 14.9C19.6 16.9 18.5 17.8 17.6 18.1C18.2 15.9 18.4 13.7 18 11.5Z"
        pathLength={1}
        stroke="var(--t-secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={strokeClass}
        style={{ transitionDelay: '220ms' }}
      />
    </svg>
  );
}

/**
 * Self-drawing Egyptian mashrabiya-inspired geometric hairline divider.
 * Draws symmetrically outward from a centered diamond star as it enters view.
 */
export function OrnamentalDivider({ className = '' }: { className?: string }) {
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`flex items-center justify-center ${visible ? 'is-visible' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 320 20"
        fill="none"
        className="h-5 w-full max-w-xs overflow-visible"
      >
        <path
          d="M148 10 H12"
          pathLength={1}
          stroke="var(--t-secondary)"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="svg-draw-path"
        />
        <path
          d="M172 10 H308"
          pathLength={1}
          stroke="var(--t-secondary)"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="svg-draw-path"
        />
        {/* Central diamond star */}
        <path
          d="M160 2 L168 10 L160 18 L152 10 Z"
          pathLength={1}
          stroke="var(--t-accent)"
          strokeWidth="1.4"
          strokeLinejoin="round"
          className="svg-draw-path"
          style={{ transitionDelay: '240ms' }}
        />
        <circle
          cx="160"
          cy="10"
          r="2"
          fill="var(--t-secondary)"
          className="transition-opacity duration-500"
          style={{ opacity: visible ? 1 : 0, transitionDelay: '480ms' }}
        />
      </svg>
    </div>
  );
}

/**
 * Lightweight living charcoal ember particles & delicate smoke wisps for dark hero / CTA surfaces.
 * Uses pure GPU transform/opacity animations and stays disabled on reduced motion.
 */
const EMBER_SPECS: Array<{
  right: string;
  bottom: string;
  size: number;
  dur: string;
  delay: string;
  drift: string;
  gold?: boolean;
}> = [
  { right: '14%', bottom: '8%', size: 4, dur: '4.6s', delay: '0s', drift: '-18px' },
  { right: '22%', bottom: '4%', size: 3, dur: '5.4s', delay: '1.1s', drift: '22px', gold: true },
  { right: '34%', bottom: '10%', size: 5, dur: '4.2s', delay: '0.6s', drift: '-14px' },
  { right: '48%', bottom: '6%', size: 3, dur: '5.8s', delay: '2.2s', drift: '18px', gold: true },
  { right: '63%', bottom: '9%', size: 4, dur: '4.9s', delay: '1.5s', drift: '-24px' },
  { right: '76%', bottom: '5%', size: 3, dur: '5.1s', delay: '0.4s', drift: '16px', gold: true },
  { right: '85%', bottom: '11%', size: 4, dur: '4.4s', delay: '2.7s', drift: '-12px' },
  { right: '28%', bottom: '2%', size: 2.5, dur: '6.1s', delay: '3.1s', drift: '10px' },
];

export function EmberAtmosphere({ dense = false }: { dense?: boolean }) {
  const specs = dense ? EMBER_SPECS : EMBER_SPECS.slice(0, 6);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
    >
      {/* Soft warm smoke wisps rising from charcoal bed */}
      <svg
        viewBox="0 0 240 160"
        fill="none"
        className="anim-smoke absolute bottom-0 left-[12%] h-40 w-60 opacity-0"
      >
        <path
          d="M120 155 C95 120 148 92 112 58 C88 35 126 16 116 4"
          stroke="var(--t-secondary)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeOpacity="0.16"
        />
      </svg>
      <svg
        viewBox="0 0 240 160"
        fill="none"
        className="anim-smoke absolute bottom-0 right-[18%] h-44 w-64 opacity-0"
        style={{ animationDelay: '3.6s' }}
      >
        <path
          d="M120 155 C146 118 98 88 128 52 C148 28 114 14 126 4"
          stroke="var(--t-accent)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeOpacity="0.12"
        />
      </svg>

      {/* Tiny warm glowing embers drifting upward */}
      {specs.map((spec, idx) => (
        <span
          key={idx}
          className="anim-ember absolute rounded-full opacity-0"
          style={
            {
              right: spec.right,
              bottom: spec.bottom,
              width: `${spec.size}px`,
              height: `${spec.size}px`,
              backgroundColor: spec.gold ? '#e8c47a' : 'var(--t-accent)',
              boxShadow: spec.gold
                ? '0 0 10px 2px rgba(232,196,122,0.55)'
                : '0 0 10px 2px rgba(217,84,26,0.65)',
              '--ember-dur': spec.dur,
              '--ember-delay': spec.delay,
              '--ember-drift': spec.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Live breathing status beacon dot (used beside Open Now indicators).
 */
export function LiveBeacon({ isOpen }: { isOpen: boolean }) {
  const color = isOpen ? '#59d988' : 'var(--t-danger)';
  return (
    <span className="relative inline-flex h-2 w-2 shrink-0" aria-hidden="true">
      {isOpen && (
        <span
          className="anim-beacon-ring absolute inline-flex h-full w-full rounded-full"
          style={{ backgroundColor: color }}
        />
      )}
      <span
        className="relative inline-flex h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

/**
 * Smooth ease-out count-up animation for stat values like "+60", "35", "100%".
 * Leaves non-numeric values untouched and snaps immediately on reduced-motion.
 */
export function AnimatedStatValue({
  value,
  active,
}: {
  value: string;
  active: boolean;
}) {
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match || !active) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const prefix = match[1];
    const target = parseFloat(match[2]);
    const suffix = match[3];
    const isInt = !match[2].includes('.');
    const duration = 1050;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth ease-out cubic curve
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      const formatted = isInt ? String(Math.round(current)) : current.toFixed(1);
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, value]);

  return <>{display}</>;
}
