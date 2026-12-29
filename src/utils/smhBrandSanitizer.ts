import type { AppConfig } from '../types';

/**
 * Removes sample-brand leftovers (promo codes like WAQID10, founding year like 1962,
 * latin demo brand mark, and stale SEO titles) whenever a prospect opens a raw sample
 * URL with their own custom ?brand=... name.
 */
export function sanitizeConfigForCustomBrand(
  baseConfig: AppConfig,
  brandName?: string | null
): AppConfig {
  const cleanBrand = String(brandName || '').trim();
  if (!cleanBrand) return baseConfig;

  const city = baseConfig.business.city || 'الإسكندرية';
  const tagline = String(baseConfig.business.tagline || '');
  const cleanTagline = /1962|١٩٦٢|1988|١٩٨٨|وقيد|waqid/i.test(tagline)
    ? `${baseConfig.business.businessType || 'طلب مباشر'} — ${city}`
    : tagline;

  return {
    ...baseConfig,
    business: {
      ...baseConfig.business,
      name: cleanBrand,
      latinName: '',
      establishedYear: '',
      tagline: cleanTagline,
      story: {
        ...baseConfig.business.story,
        stats: [],
      },
    },
    announcement: {
      ...baseConfig.announcement,
      enabled: false,
      text: '',
      code: undefined,
    },
    offers: {
      ...baseConfig.offers,
      promoCodes: [],
      promoBanner: undefined,
    },
    seo: {
      ...baseConfig.seo,
      title: `${cleanBrand} | ${baseConfig.business.businessType || 'منيو الطلب المباشر'} — ${city}`,
      description: `تصفح منيو ${cleanBrand} في ${city} واطلب مباشرة عبر واتساب.`,
    },
  };
}
