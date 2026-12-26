import { useEffect, useState } from 'react';

/**
 * Scroll Spy hook: tracks which menu category section is currently closest to the top.
 */
export function useScrollSpy(sectionIds: string[], enabled: boolean, offset = 180) {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] || '');

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) return;

    const handleScroll = () => {
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(`menu-cat-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sectionIds.join(','), enabled, offset]);

  return [activeId, setActiveId] as const;
}
