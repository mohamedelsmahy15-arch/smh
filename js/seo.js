/**
 * seo.js — Dynamic local SEO, Open Graph, Twitter Cards & Schema.org JSON-LD injector.
 * Populated 100% from config.json.
 */

function upsertMeta(selector, attrs) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      el.setAttribute(key, String(value));
    }
  });
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined' || !href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Build Schema.org Restaurant + Menu JSON-LD object from config.
 * @param {Object} config
 */
export function buildRestaurantSchema(config) {
  const business = config?.business || {};
  const seo = config?.seo || {};
  const categories = config?.menu?.categories || [];
  const items = config?.menu?.items || [];
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const canonical = seo.canonicalUrl || origin || '';
  const imageUrl = seo.ogImage
    ? seo.ogImage.startsWith('http')
      ? seo.ogImage
      : `${origin}${seo.ogImage}`
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: business.name || '',
    alternateName: business.latinName || undefined,
    description: seo.description || business.description || '',
    servesCuisine: seo.servesCuisine || business.businessType || undefined,
    priceRange: seo.priceRange || '$$',
    telephone: business.whatsapp ? `+${String(business.whatsapp).replace(/\D/g, '')}` : undefined,
    image: imageUrl,
    url: canonical || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.city || '',
      streetAddress: business.branchAddress || business.areaHighlight || '',
      addressCountry: 'EG',
    },
    areaServed: (config?.delivery?.zones || [])
      .filter((z) => z.active !== false)
      .map((z) => ({ '@type': 'Place', name: `${z.name}, ${business.city || ''}` })),
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: categories.map((cat) => ({
        '@type': 'MenuSection',
        name: cat.name,
        description: cat.description || undefined,
        hasMenuItem: items
          .filter((item) => item.categoryId === cat.id)
          .map((item) => ({
            '@type': 'MenuItem',
            name: item.name,
            description: item.desc || undefined,
            offers: {
              '@type': 'Offer',
              price: Number(item.price || 0),
              priceCurrency: business.currency || 'EGP',
              availability: item.soldOut
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            },
          })),
      })),
    },
  };
}

/**
 * Apply SEO metadata, OG/Twitter tags, Google Fonts stylesheet, and JSON-LD script.
 * @param {Object} config
 * @param {Object} activeTheme
 */
export function applySeoAndThemeMeta(config, activeTheme) {
  if (typeof document === 'undefined') return;
  const seo = config?.seo || {};
  const business = config?.business || {};

  const title = seo.title || `${business.name || ''} — ${business.tagline || ''}`;
  document.title = title;

  const description = seo.description || business.description || '';
  const canonical =
    seo.canonicalUrl ||
    (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

  upsertMeta('meta[name="description"]', { name: 'description', content: description });
  if (seo.keywords) {
    upsertMeta('meta[name="keywords"]', { name: 'keywords', content: seo.keywords });
  }
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: seo.siteName || business.name || '' });
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: seo.locale || 'ar_EG' });
  if (canonical) {
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertLink('canonical', canonical);
  }
  if (seo.ogImage) {
    const absImage = seo.ogImage.startsWith('http')
      ? seo.ogImage
      : `${window.location.origin}${seo.ogImage}`;
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absImage });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absImage });
  }

  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });

  if (activeTheme?.colors?.bg) {
    upsertMeta('meta[name="theme-color"]', { name: 'theme-color', content: activeTheme.colors.bg });
  }

  if (activeTheme?.fonts?.googleFontsUrl) {
    let fontLink = document.head.querySelector('link[data-theme-fonts="true"]');
    if (!fontLink) {
      fontLink = document.createElement('link');
      fontLink.setAttribute('rel', 'stylesheet');
      fontLink.setAttribute('data-theme-fonts', 'true');
      document.head.appendChild(fontLink);
    }
    if (fontLink.getAttribute('href') !== activeTheme.fonts.googleFontsUrl) {
      fontLink.setAttribute('href', activeTheme.fonts.googleFontsUrl);
    }
  }

  // Restaurant + Menu Schema.org JSON-LD
  let ldScript = document.head.querySelector('script[data-schema="restaurant"]');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.setAttribute('type', 'application/ld+json');
    ldScript.setAttribute('data-schema', 'restaurant');
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(buildRestaurantSchema(config));
}
