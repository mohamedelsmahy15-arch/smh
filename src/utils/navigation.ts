import type { AppConfig } from '../types';

export function getAvailableSections(config: AppConfig, sectionOrder?: string[]): Set<string> {
  const order = sectionOrder && sectionOrder.length > 0
    ? sectionOrder
    : config.sections && config.sections.length > 0
      ? config.sections
      : ['hero', 'trust', 'featured', 'menu', 'offers', 'story', 'reviews', 'delivery', 'faq'];

  const set = new Set<string>();
  const hasFeatured = (config.menu?.items || []).some((i) => i.featured);
  const hasMenu = (config.menu?.items || []).length > 0;
  const hasOffers =
    (config.offers?.combos || []).length > 0 ||
    Boolean(config.offers?.promoBanner?.title);
  const hasReviews = (config.social_proof?.reviews || []).length > 0;
  const hasFaq = (config.faq?.items || []).length > 0;

  for (const key of order) {
    if (key === 'featured' && !hasFeatured) continue;
    if (key === 'menu' && !hasMenu) continue;
    if (key === 'offers' && !hasOffers) continue;
    if (key === 'reviews' && !hasReviews) continue;
    if (key === 'faq' && !hasFaq) continue;
    set.add(key);
  }
  return set;
}

export function isSectionAvailable(
  target: string | undefined,
  availableSections: Set<string>
): boolean {
  if (!target) return false;
  if (target === '#top') return true;
  if (!target.startsWith('#')) return true;
  const id = target.slice(1);
  return availableSections.has(id);
}

export function scrollToTarget(target: string): boolean {
  if (!target) return false;
  if (target === '#top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }
  const id = target.startsWith('#') ? target.slice(1) : target;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}
