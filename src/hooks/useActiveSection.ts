import { useEffect, useState } from 'react';

/**
 * Tracks scroll state and the currently visible page section (ScrollSpy)
 * so Header & MobileBottomNav stay lively and responsive as the user scrolls.
 */
export function useActiveSection(sectionIds: string[]) {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] || 'top');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;

    const compute = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      setScrolled(y > 24);

      if (y < 140) {
        setActiveId('top');
        return;
      }

      // Trigger line ~32% down viewport (below sticky announcement + header)
      const probe = Math.min(260, window.innerHeight * 0.34);
      let bestId = 'top';
      let bestTop = -Infinity;

      for (const id of sectionIds) {
        if (id === 'top') continue;
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > 96 && rect.top > bestTop) {
          bestTop = rect.top;
          bestId = id;
        }
      }

      // If near the very bottom of the page, highlight the last available section
      const nearBottom =
        window.innerHeight + y >= Math.max(0, document.documentElement.scrollHeight - 80);
      if (nearBottom) {
        for (let i = sectionIds.length - 1; i >= 0; i--) {
          if (sectionIds[i] !== 'top' && document.getElementById(sectionIds[i])) {
            bestId = sectionIds[i];
            break;
          }
        }
      }

      if (bestId !== 'top') {
        setActiveId(bestId);
      } else {
        setActiveId('top');
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sectionIds.join('|')]);

  return { activeId, scrolled, setActiveId };
}
