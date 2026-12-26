/**
 * tracking.js — Unified analytics adapter for Meta Pixel, GA4 & TikTok Pixel.
 * Only activates vendors whose IDs are populated in config.json -> tracking.
 */

let trackingConfig = {
  metaPixelId: '',
  gaMeasurementId: '',
  tiktokPixelId: '',
  debug: false,
};
let initialized = false;

function injectScript(id, src) {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const s = document.createElement('script');
  s.id = id;
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/**
 * Initialize configured tracking scripts.
 * @param {Object} cfg
 */
export function initTracking(cfg = {}) {
  trackingConfig = { ...trackingConfig, ...cfg };
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Google Analytics 4
  if (trackingConfig.gaMeasurementId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', trackingConfig.gaMeasurementId);
    injectScript(
      'ga4-script',
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(trackingConfig.gaMeasurementId)}`
    );
  }

  // Meta Pixel
  if (trackingConfig.metaPixelId) {
    /* eslint-disable */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', trackingConfig.metaPixelId);
    window.fbq('track', 'PageView');
  }

  // TikTok Pixel
  if (trackingConfig.tiktokPixelId) {
    injectScript('ttq-script', 'https://analytics.tiktok.com/i18n/pixel/events.js');
  }
}

/**
 * Dispatch a standard conversion event:
 * 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'WhatsAppClick'
 * @param {string} eventName
 * @param {Object} payload
 */
export function trackEvent(eventName, payload = {}) {
  if (typeof window === 'undefined') return;

  if (trackingConfig.debug) {
    console.info('[tracking]', eventName, payload);
  }

  if (trackingConfig.metaPixelId && typeof window.fbq === 'function') {
    const metaEvent = eventName === 'WhatsAppClick' ? 'Contact' : eventName;
    window.fbq('track', metaEvent, payload);
  }

  if (trackingConfig.gaMeasurementId && typeof window.gtag === 'function') {
    const gaMap = {
      ViewContent: 'view_item',
      AddToCart: 'add_to_cart',
      InitiateCheckout: 'begin_checkout',
      WhatsAppClick: 'whatsapp_order_click',
    };
    window.gtag('event', gaMap[eventName] || eventName, payload);
  }

  if (trackingConfig.tiktokPixelId && typeof window.ttq?.track === 'function') {
    window.ttq.track(eventName, payload);
  }
}
