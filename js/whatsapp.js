/**
 * whatsapp.js — Portable Egyptian phone validator, UTM capture, and wa.me message builder.
 * Zero React dependencies.
 */

export const UTM_STORAGE_KEY = 'waqid_template_utm_v1';

/**
 * Normalize an Egyptian phone number into international WhatsApp format (20XXXXXXXXXX, no leading 0 or +).
 * @param {string} rawPhone
 * @returns {string}
 */
export function normalizeEgyptianWhatsAppNumber(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0020')) return '20' + digits.slice(4);
  if (digits.startsWith('20')) {
    const local = digits.slice(2);
    return '20' + (local.startsWith('0') ? local.slice(1) : local);
  }
  if (digits.startsWith('0')) return '20' + digits.slice(1);
  if (digits.length === 10 && digits.startsWith('1')) return '20' + digits;
  return digits;
}

/**
 * Validate Egyptian mobile number formats:
 * 010xxxxxxxx, 011xxxxxxxx, 012xxxxxxxx, 015xxxxxxxx
 * Also accepts +201..., 201..., 00201..., spaces or dashes.
 * @param {string} rawPhone
 * @returns {boolean}
 */
export function isValidEgyptianMobile(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[\s\-()]/g, '');
  return /^(?:(?:\+?20|0020)0?|0)?1[0125]\d{8}$/.test(cleaned);
}

/**
 * Capture UTM query parameters from URL search string and optionally persist in sessionStorage.
 * @param {string} search
 * @returns {any}
 */
export function parseUtmParams(search = '') {
  const params = new URLSearchParams(search || '');
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const utm = {};
  keys.forEach((key) => {
    const value = params.get(key);
    if (value) utm[key] = value.trim().slice(0, 80);
  });
  return utm;
}

/**
 * Read & save UTM params in browser sessionStorage so attribution survives navigation.
 * @returns {any}
 */
export function captureAndGetUtm(tenantId = '') {
  try {
    if (typeof window === 'undefined') return {};
    const clean = String(tenantId || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const key = clean ? `${UTM_STORAGE_KEY}__${clean}` : UTM_STORAGE_KEY;
    const fresh = parseUtmParams(window.location.search);
    if (Object.keys(fresh).length > 0) {
      sessionStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }
    const stored = sessionStorage.getItem(key);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Format UTM params into a compact human-readable label.
 * @param {any} utm
 * @returns {string}
 */
export function formatUtmLabel(utm = {}) {
  const parts = [];
  if (utm.utm_source) parts.push(utm.utm_source);
  if (utm.utm_medium) parts.push(utm.utm_medium);
  if (utm.utm_campaign) parts.push(utm.utm_campaign);
  return parts.join(' / ');
}

/**
 * Build a clean, structured Arabic order message for WhatsApp.
 * @param {any} params
 * @returns {string}
 */
export function buildWhatsAppOrderMessage({
  config,
  lines = [],
  totals,
  form,
  utm = {},
}) {
  const business = config?.business || {};
  const wa = config?.whatsapp || {};
  const labels = wa.labels || {};
  const currency = business.currencyLabel || 'ج';
  const linesOut = [];

  linesOut.push(`${business.name || ''} — ${wa.headerTitle || 'طلب جديد'}`);
  if (wa.greeting) linesOut.push(wa.greeting);
  linesOut.push('──────────────');

  // Customer data
  linesOut.push(`${labels.customer || 'بيانات العميل'}:`);
  linesOut.push(`• ${labels.name || 'الاسم'}: ${String(form.name || '').trim()}`);
  linesOut.push(`• ${labels.phone || 'الموبايل'}: ${String(form.phone || '').trim()}`);
  linesOut.push(
    `• ${labels.mode || 'طريقة الاستلام'}: ${
      form.mode === 'pickup'
        ? labels.pickupMode || 'استلام من الفرع'
        : labels.deliveryMode || 'توصيل'
    }`
  );
  if (form.mode !== 'pickup') {
    if (totals?.zone?.name) {
      linesOut.push(`• ${labels.area || 'المنطقة'}: ${totals.zone.name}`);
    }
    if (String(form.address || '').trim()) {
      linesOut.push(`• ${labels.address || 'العنوان'}: ${String(form.address).trim()}`);
    }
  } else if (business.branchAddress) {
    linesOut.push(`• ${labels.address || 'العنوان'}: ${business.branchAddress}`);
  }

  const paymentMethod = (config?.delivery?.paymentMethods || []).find(
    (m) => m.id === form.payment
  );
  linesOut.push(`• ${labels.payment || 'الدفع'}: ${paymentMethod?.label || 'كاش عند الاستلام'}`);

  linesOut.push('');
  linesOut.push(`${labels.items || 'الأصناف'}:`);

  lines.forEach((line, idx) => {
    const lineTotal = Number(line.unitPrice || 0) * Number(line.qty || 0);
    linesOut.push(`${idx + 1}. ${line.name} × ${line.qty} = ${lineTotal} ${currency}`);
    if (line.size?.label) {
      linesOut.push(`   - ${labels.size || 'الحجم'}: ${line.size.label}`);
    }
    if (Array.isArray(line.addons) && line.addons.length > 0) {
      const addonText = line.addons
        .map((a) => (a.price > 0 ? `${a.label} (+${a.price} ${currency})` : a.label))
        .join('، ');
      linesOut.push(`   - ${labels.addons || 'إضافات'}: ${addonText}`);
    }
    if (line.note && line.note.trim()) {
      linesOut.push(`   - ${labels.itemNote || 'ملاحظة'}: ${line.note.trim()}`);
    }
  });

  linesOut.push('');
  linesOut.push('──────────────');
  linesOut.push(`${labels.subtotal || 'المجموع الفرعي'}: ${totals.subtotal} ${currency}`);
  if (totals.discount > 0 && totals.promoResult?.promo?.code) {
    linesOut.push(
      `${labels.discount || 'الخصم'} (${totals.promoResult.promo.code}): -${totals.discount} ${currency}`
    );
  }
  linesOut.push(
    `${labels.deliveryFee || 'التوصيل'}: ${
      totals.deliveryFee === 0
        ? labels.free || 'مجاني'
        : `${totals.deliveryFee} ${currency}`
    }`
  );
  linesOut.push(`${labels.total || 'الإجمالي'}: ${totals.total} ${currency}`);

  if (String(form.note || '').trim()) {
    linesOut.push('');
    linesOut.push(`${labels.orderNote || 'ملاحظة على الطلب'}: ${String(form.note).trim()}`);
  }

  const utmText = formatUtmLabel(utm);
  if (wa.includeUtm && utmText) {
    linesOut.push('');
    linesOut.push(`${labels.source || 'مصدر الزيارة'}: ${utmText}`);
  }

  if (wa.footerNote) {
    linesOut.push('');
    linesOut.push(wa.footerNote);
  }

  return linesOut.join('\n');
}

/**
 * Build a clean, structured Arabic booking request message for WhatsApp (clinics, salons, services).
 * @param {any} params
 * @returns {string}
 */
export function buildWhatsAppBookingMessage({
  config,
  service,
  bookingForm,
  utm = {},
}) {
  const business = config?.business || {};
  const wa = config?.whatsapp || {};
  const labels = wa.labels || {};
  const bookingCfg = config?.booking || {};
  const currency = business.currencyLabel || 'ج';
  const linesOut = [];

  linesOut.push(`${business.name || ''} — ${wa.headerTitle || 'طلب حجز جديد'}`);
  if (wa.greeting) linesOut.push(wa.greeting);
  linesOut.push('──────────────');

  if (service) {
    linesOut.push(`• ${labels.service || 'الخدمة'}: ${service.name}`);
    if (service.price > 0) {
      linesOut.push(`• السعر التقريبي: ${service.price} ${currency}`);
    }
    if (service.duration) {
      linesOut.push(`• ${bookingCfg.durationLabel || 'المدة'}: ${service.duration}`);
    }
    if (service.specialist) {
      linesOut.push(`• ${bookingCfg.specialistLabel || 'مع'}: ${service.specialist}`);
    }
  }

  linesOut.push('');
  linesOut.push(`${labels.customer || 'بيانات العميل'}:`);
  linesOut.push(`• ${labels.name || 'الاسم'}: ${String(bookingForm?.name || '').trim()}`);
  linesOut.push(`• ${labels.phone || 'الموبايل'}: ${String(bookingForm?.phone || '').trim()}`);
  if (bookingForm?.date) {
    linesOut.push(`• ${labels.date || 'التاريخ المفضل'}: ${bookingForm.date}`);
  }
  if (bookingForm?.time) {
    linesOut.push(`• ${labels.time || 'الموعد المفضل'}: ${bookingForm.time}`);
  }

  if (String(bookingForm?.note || '').trim()) {
    linesOut.push('');
    linesOut.push(`${labels.orderNote || 'ملاحظات'}: ${String(bookingForm.note).trim()}`);
  }

  const utmText = formatUtmLabel(utm);
  if (wa.includeUtm && utmText) {
    linesOut.push('');
    linesOut.push(`${labels.source || 'مصدر الزيارة'}: ${utmText}`);
  }

  if (wa.footerNote) {
    linesOut.push('');
    linesOut.push(wa.footerNote);
  }

  return linesOut.join('\n');
}

/**
 * Copy text safely using Clipboard API with a hidden textarea fallback for older WebViews/browsers.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyTextSafely(text) {
  const safeText = String(text || '');
  if (!safeText) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(safeText);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document === 'undefined') return false;
    const area = document.createElement('textarea');
    area.value = safeText;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Build a properly encoded wa.me URL.
 * @param {string} rawBusinessPhone
 * @param {string} message
 * @returns {string}
 */
export function buildWhatsAppUrl(rawBusinessPhone, message) {
  const intlPhone = normalizeEgyptianWhatsAppNumber(rawBusinessPhone);
  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message || '')}`;
}
