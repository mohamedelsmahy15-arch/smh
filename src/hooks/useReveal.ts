import { useEffect, useRef, useState } from 'react';

/**
 * Resilient IntersectionObserver hook for silky, never-stuck scroll-triggered entrances.
 * Pre-reveals slightly before entering the viewport, supports fast anchor jumps,
 * and includes a short safety fallback so nothing stays hidden on any device.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.01) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    let settled = false;
    const revealNow = () => {
      if (settled) return;
      settled = true;
      setVisible(true);
    };

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      // Reveal immediately if already near or above the viewport (handles anchor jumps & refreshes)
      return rect.top <= vh + 110;
    };

    if (isInOrAboveViewport()) {
      revealNow();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 110)) {
          revealNow();
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px 90px 0px' }
    );

    observer.observe(el);

    const onScrollCheck = () => {
      if (isInOrAboveViewport()) {
        revealNow();
        observer.disconnect();
        window.removeEventListener('scroll', onScrollCheck);
      }
    };

    window.addEventListener('scroll', onScrollCheck, { passive: true });
    // Safety net: ensure tall/off-flow elements never stay invisible on exotic viewports
    const safetyTimer = window.setTimeout(() => {
      if (isInOrAboveViewport()) revealNow();
    }, 650);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollCheck);
      window.clearTimeout(safetyTimer);
    };
  }, [threshold]);

  return { ref, visible };
}
