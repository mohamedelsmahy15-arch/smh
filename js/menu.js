/**
 * menu.js — Portable pure menu logic (zero DOM / React dependencies).
 * Ready to copy directly into React Native or reuse across frameworks.
 */

/**
 * Normalize Arabic & Latin text for forgiving search matching.
 * Handles alef variants, taa marbouta, alef maqsoura, and diacritics.
 * @param {string} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

/**
 * Calculate unit price for a menu item given selected size and addons.
 * @param {any} item
 * @param {any} selectedSize
 * @param {Array<any>} selectedAddons
 * @returns {number}
 */
export function calculateItemUnitPrice(item, selectedSize = null, selectedAddons = []) {
  const basePrice = selectedSize && typeof selectedSize.price === 'number'
    ? selectedSize.price
    : Number(item?.price || 0);
  const addonsTotal = (selectedAddons || []).reduce(
    (sum, addon) => sum + Number(addon?.price || 0),
    0
  );
  return Math.max(0, Math.round(basePrice + addonsTotal));
}

/**
 * Check if a menu item has required options (sizes) or optional addons.
 * @param {any} item
 * @returns {boolean}
 */
export function itemNeedsModal(item) {
  const hasSizes = Array.isArray(item?.sizes) && item.sizes.length > 0;
  const hasAddons = Array.isArray(item?.addons) && item.addons.length > 0;
  return hasSizes || hasAddons;
}

/**
 * Filter menu items by categoryId and/or search query.
 * @param {Array<any>} items
 * @param {{ categoryId?: string, query?: string }} options
 * @returns {Array<any>}
 */
export function filterMenuItems(items, { categoryId = 'all', query = '' } = {}) {
  const normalizedQuery = normalizeText(query);
  return (items || []).filter((item) => {
    if (categoryId && categoryId !== 'all' && item.categoryId !== categoryId) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = normalizeText(
      [item.name, item.desc, item.badge].filter(Boolean).join(' ')
    );
    return haystack.includes(normalizedQuery);
  });
}

/**
 * Group menu items by their category order.
 * @param {Array<any>} categories
 * @param {Array<any>} items
 * @param {string} query
 * @returns {Array<{ category: any, items: Array<any> }>}
 */
export function groupMenuByCategory(categories, items, query = '') {
  const filtered = filterMenuItems(items, { categoryId: 'all', query });
  return (categories || [])
    .map((category) => ({
      category,
      items: filtered.filter((item) => item.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Return featured/best-seller items (excluding empty list).
 * @param {Array<any>} items
 * @param {number} limit
 * @returns {Array<any>}
 */
export function getFeaturedItems(items, limit = 4) {
  const source = (items || []).filter((item) => item.featured && !item.soldOut);
  const pool = source.length > 0 ? source : (items || []).filter((item) => !item.soldOut);

  // Interleave round-robin by categoryId so multi-specialty menus represent every category fairly.
  const buckets = new Map();
  for (const item of pool) {
    const key = item.categoryId || '__default__';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }
  if (buckets.size <= 1) {
    return pool.slice(0, limit);
  }

  const interleaved = [];
  const lists = Array.from(buckets.values());
  let round = 0;
  let added = true;
  while (added && interleaved.length < limit) {
    added = false;
    for (const list of lists) {
      if (round < list.length && interleaved.length < limit) {
        interleaved.push(list[round]);
        added = true;
      }
    }
    round += 1;
  }
  return interleaved;
}

/**
 * Guard: can this item be added to cart?
 * @param {any} item
 * @returns {boolean}
 */
export function canAddItem(item) {
  return Boolean(item) && !item.soldOut;
}

/**
 * Get the lowest display price for items that have multiple sizes.
 * @param {any} item
 * @returns {number}
 */
export function getDisplayPrice(item) {
  if (Array.isArray(item?.sizes) && item.sizes.length > 0) {
    return Math.min(...item.sizes.map((s) => Number(s.price || 0)));
  }
  return Number(item?.price || 0);
}

/**
 * Compute transparent price framing metadata for cards and detail sheets.
 * @param {any} item
 * @returns {{ price: number, isStartingFrom: boolean, baseSizeLabel: string | null, sizeCount: number, addonCount: number, hasOptions: boolean }}
 */
export function getPriceMeta(item) {
  const sizes = Array.isArray(item?.sizes) ? item.sizes : [];
  const addons = Array.isArray(item?.addons) ? item.addons : [];
  const sizeCount = sizes.length;
  const addonCount = addons.length;
  const hasOptions = sizeCount > 0 || addonCount > 0;

  if (sizeCount === 0) {
    return {
      price: Number(item?.price || 0),
      isStartingFrom: false,
      baseSizeLabel: null,
      sizeCount,
      addonCount,
      hasOptions,
    };
  }

  let lowest = sizes[0];
  let maxPrice = Number(sizes[0]?.price || 0);
  for (const s of sizes) {
    const p = Number(s?.price || 0);
    if (p < Number(lowest?.price || 0)) lowest = s;
    if (p > maxPrice) maxPrice = p;
  }

  const minPrice = Number(lowest?.price || 0);
  const isStartingFrom = sizeCount > 1 && maxPrice > minPrice;

  return {
    price: minPrice,
    isStartingFrom,
    baseSizeLabel: lowest?.label ? String(lowest.label) : null,
    sizeCount,
    addonCount,
    hasOptions,
  };
}

/**
 * Suggest complementary available items for cross-sell ("كمّل سفرتك بـ").
 * Prioritizes items from other categories first, then same category.
 * @param {Array<any>} items
 * @param {any} currentItem
 * @param {number} limit
 * @returns {Array<any>}
 */
export function getComplementaryItems(items, currentItem, limit = 3) {
  if (!currentItem) return [];
  const others = (items || []).filter((i) => canAddItem(i) && i.id !== currentItem.id);
  const diffCat = others.filter((i) => i.categoryId !== currentItem.categoryId);
  const sameCat = others.filter((i) => i.categoryId === currentItem.categoryId);
  return [...diffCat, ...sameCat].slice(0, limit);
}

/**
 * Suggest available alternative items when an item is sold out.
 * Prioritizes same category first, then featured items, then remaining available items.
 * @param {Array<any>} items
 * @param {any} currentItem
 * @param {number} limit
 * @returns {Array<any>}
 */
export function getAlternativeItems(items, currentItem, limit = 3) {
  if (!currentItem) return [];
  const others = (items || []).filter((i) => canAddItem(i) && i.id !== currentItem.id);
  const sameCat = others.filter((i) => i.categoryId === currentItem.categoryId);
  const featuredOther = others.filter((i) => i.categoryId !== currentItem.categoryId && i.featured);
  const rest = others.filter((i) => i.categoryId !== currentItem.categoryId && !i.featured);
  return [...sameCat, ...featuredOther, ...rest].slice(0, limit);
}

