/**
 * cart.js — Portable pure cart, promo code, delivery fee & localStorage logic.
 * Zero DOM / React dependencies.
 */

import { calculateItemUnitPrice } from './menu.js';

export const CART_STORAGE_KEY = 'waqid_template_cart_v1';
export const CUSTOMER_STORAGE_KEY = 'waqid_template_customer_v1';
export const FAVORITES_STORAGE_KEY = 'waqid_template_favorites_v1';

/**
 * Namespace a storage key per tenant so multi-tenant storefronts never collide on the same origin.
 * @param {string} baseKey
 * @param {string} [tenantId]
 * @returns {string}
 */
export function getTenantStorageKey(baseKey, tenantId = '') {
  const clean = String(tenantId || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return clean ? `${baseKey}__${clean}` : baseKey;
}

/**
 * Build a deterministic cart line key so identical item+size+addons+note merge cleanly.
 * @param {string} itemId
 * @param {string|null} sizeId
 * @param {Array<string>} addonIds
 * @param {string} note
 * @returns {string}
 */
export function buildLineKey(itemId, sizeId = null, addonIds = [], note = '') {
  const sortedAddons = [...(addonIds || [])].sort().join(',');
  const cleanNote = String(note || '').trim().toLowerCase();
  return `${itemId}__${sizeId || 'base'}__${sortedAddons}__${cleanNote}`;
}

/**
 * Add an item (or combo) to the cart immutably.
 * Rejects sold-out items safely.
 * @param {Array<any>} lines
 * @param {{ item: any, qty?: number, size?: any|null, addons?: Array<any>, note?: string, isCombo?: boolean }} payload
 * @returns {Array<any>}
 */
export function addToCart(lines, { item, qty = 1, size = null, addons = [], note = '', isCombo = false }) {
  if (!item || item.soldOut) return lines;
  const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
  const cleanNote = String(note || '').trim();
  const unitPrice = isCombo
    ? Number(item.price || 0)
    : calculateItemUnitPrice(item, size, addons);
  const addonIds = (addons || []).map((a) => a.id);
  const key = buildLineKey(item.id, size?.id || null, addonIds, cleanNote);

  const existingIndex = (lines || []).findIndex((line) => line.key === key);
  if (existingIndex >= 0) {
    return lines.map((line, idx) =>
      idx === existingIndex ? { ...line, qty: line.qty + safeQty } : line
    );
  }

  return [
    ...(lines || []),
    {
      key,
      id: item.id,
      name: item.name,
      image: item.image || '',
      unitPrice,
      qty: safeQty,
      size: size ? { id: size.id, label: size.label, price: size.price } : null,
      addons: (addons || []).map((a) => ({ id: a.id, label: a.label, price: Number(a.price || 0) })),
      note: cleanNote,
      isCombo: Boolean(isCombo),
    },
  ];
}

/**
 * Update line quantity by delta (+1 / -1). Removes the line if qty <= 0.
 * @param {Array<any>} lines
 * @param {string} lineKey
 * @param {number} delta
 * @returns {Array<any>}
 */
export function updateLineQty(lines, lineKey, delta) {
  return (lines || [])
    .map((line) =>
      line.key === lineKey ? { ...line, qty: line.qty + Number(delta || 0) } : line
    )
    .filter((line) => line.qty > 0);
}

/**
 * Update note on a cart line.
 * @param {Array<any>} lines
 * @param {string} lineKey
 * @param {string} note
 * @returns {Array<any>}
 */
export function updateLineNote(lines, lineKey, note) {
  return (lines || []).map((line) =>
    line.key === lineKey ? { ...line, note: String(note || '') } : line
  );
}

/**
 * Remove a cart line completely.
 * @param {Array<any>} lines
 * @param {string} lineKey
 * @returns {Array<any>}
 */
export function removeLine(lines, lineKey) {
  return (lines || []).filter((line) => line.key !== lineKey);
}

/**
 * Validate and calculate discount for a promo code.
 * @param {string} rawCode
 * @param {Array<any>} promoCodes
 * @param {number} subtotal
 * @returns {{ valid: boolean, reason: 'empty'|'invalid'|'minOrder'|null, promo: any|null, discount: number }}
 */
export function evaluatePromoCode(rawCode, promoCodes = [], subtotal = 0) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, reason: 'empty', promo: null, discount: 0 };
  }
  const promo = (promoCodes || []).find(
    (p) => p && p.active !== false && String(p.code || '').trim().toUpperCase() === code
  );
  if (!promo) {
    return { valid: false, reason: 'invalid', promo: null, discount: 0 };
  }
  const minOrder = Number(promo.minOrder || 0);
  if (subtotal < minOrder) {
    return { valid: false, reason: 'minOrder', promo, discount: 0 };
  }
  const rawDiscount =
    promo.type === 'percent'
      ? (subtotal * Number(promo.value || 0)) / 100
      : Number(promo.value || 0);
  const discount = Math.min(subtotal, Math.max(0, Math.round(rawDiscount)));
  return { valid: true, reason: null, promo, discount };
}

/**
 * Calculate cart totals, delivery fee, free delivery progress, and min order check.
 * @param {Array<any>} lines
 * @param {{ deliveryConfig?: any, mode?: 'delivery'|'pickup', zoneId?: string, promoCode?: string, promoCodes?: Array<any>, freeDeliveryBasis?: 'subtotal'|'afterDiscount' }} options
 */
export function calculateCartTotals(
  lines,
  {
    deliveryConfig = {},
    mode = 'delivery',
    zoneId = '',
    promoCode = '',
    promoCodes = [],
    freeDeliveryBasis = 'afterDiscount',
  } = {}
) {
  const safeLines = lines || [];
  const itemCount = safeLines.reduce((sum, line) => sum + Number(line.qty || 0), 0);
  const subtotal = safeLines.reduce(
    (sum, line) => sum + Number(line.unitPrice || 0) * Number(line.qty || 0),
    0
  );

  const promoResult = evaluatePromoCode(promoCode, promoCodes, subtotal);
  const discount = promoResult.valid ? promoResult.discount : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const eligibleAmount = freeDeliveryBasis === 'subtotal' ? subtotal : afterDiscount;

  const freeOver = Number(deliveryConfig.freeOver ?? 300);
  const minOrder = Number(deliveryConfig.minOrder ?? 0);
  const defaultFee = Number(deliveryConfig.fee ?? 0);
  const zone = (deliveryConfig.zones || []).find((z) => z.id === zoneId && z.active !== false);
  const baseDeliveryFee = zone ? Number(zone.fee ?? defaultFee) : defaultFee;

  const isFreeDelivery = eligibleAmount >= freeOver && eligibleAmount > 0;
  const deliveryFee =
    subtotal === 0 || mode === 'pickup' || isFreeDelivery ? 0 : baseDeliveryFee;

  const remainingForFreeDelivery = Math.max(0, freeOver - eligibleAmount);
  const freeDeliveryProgress =
    freeOver > 0 ? Math.min(100, Math.round((eligibleAmount / freeOver) * 100)) : 100;

  const meetsMinOrder = mode === 'pickup' || minOrder <= 0 || subtotal >= minOrder;
  const remainingForMinOrder = meetsMinOrder ? 0 : Math.max(0, minOrder - subtotal);
  const total = afterDiscount + deliveryFee;

  return {
    itemCount,
    subtotal,
    discount,
    afterDiscount,
    freeDeliveryBasis,
    promoResult,
    deliveryFee,
    baseDeliveryFee,
    freeOver,
    isFreeDelivery,
    remainingForFreeDelivery,
    freeDeliveryProgress,
    minOrder,
    meetsMinOrder,
    remainingForMinOrder,
    zone: zone || null,
    total,
  };
}

/**
 * Load persisted cart safely from localStorage (no-op in SSR/Node).
 * @param {string} storageKey
 * @returns {Array<any>}
 */
export function loadCartFromStorage(storageKey = CART_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persist cart safely to localStorage.
 * @param {Array<any>} lines
 * @param {string} storageKey
 */
export function saveCartToStorage(lines, storageKey = CART_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey, JSON.stringify(lines || []));
  } catch {
    // Ignore quota errors gracefully
  }
}

/**
 * Load last saved customer contact & address safely from localStorage.
 * @param {string} storageKey
 * @returns {any|null}
 */
export function loadCustomerFromStorage(storageKey = CUSTOMER_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      zoneId: typeof parsed.zoneId === 'string' ? parsed.zoneId : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
      payment: typeof parsed.payment === 'string' ? parsed.payment : '',
    };
  } catch {
    return null;
  }
}

/**
 * Persist customer contact & address safely to localStorage (omits one-off order notes).
 * @param {any} customer
 * @param {string} storageKey
 */
export function saveCustomerToStorage(customer, storageKey = CUSTOMER_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined' || !customer) return;
    const payload = {
      name: String(customer.name || '').trim(),
      phone: String(customer.phone || '').trim(),
      zoneId: String(customer.zoneId || '').trim(),
      address: String(customer.address || '').trim(),
      payment: String(customer.payment || '').trim(),
    };
    if (!payload.name && !payload.phone && !payload.address) return;
    localStorage.setItem(storageKey, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Clear saved customer contact & address from localStorage.
 * @param {string} storageKey
 */
export function clearCustomerStorage(storageKey = CUSTOMER_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Load saved favorite item IDs safely from localStorage.
 * @param {string} storageKey
 * @returns {Array<string>}
 */
export function loadFavoritesFromStorage(storageKey = FAVORITES_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Save favorite item IDs safely to localStorage.
 * @param {Array<string>} ids
 * @param {string} storageKey
 */
export function saveFavoritesToStorage(ids, storageKey = FAVORITES_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey, JSON.stringify(Array.isArray(ids) ? ids : []));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Toggle an item ID immutably in a favorites list.
 * @param {Array<string>} ids
 * @param {string} itemId
 * @returns {Array<string>}
 */
export function toggleFavoriteId(ids, itemId) {
  if (!itemId) return Array.isArray(ids) ? ids : [];
  const list = Array.isArray(ids) ? ids : [];
  return list.includes(itemId) ? list.filter((id) => id !== itemId) : [...list, itemId];
}
