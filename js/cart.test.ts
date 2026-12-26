import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CART_STORAGE_KEY,
  addToCart,
  updateLineQty,
  removeLine,
  evaluatePromoCode,
  calculateCartTotals,
  getTenantStorageKey,
} from './cart.js';

const sampleItem = {
  id: 'kofta',
  name: 'كفتة بلدي',
  price: 220,
  image: '/assets/aistudio/kofta_4b565d6b.jpg',
  soldOut: false,
};

const soldOutItem = {
  id: 'tawook',
  name: 'شيش طاووق',
  price: 180,
  soldOut: true,
};

const deliveryConfig = {
  fee: 30,
  freeOver: 300,
  minOrder: 100,
  zones: [
    { id: 'smouha', name: 'سموحة', fee: 25, active: true },
    { id: 'agami', name: 'العجمي', fee: 50, active: true },
  ],
};

const promoCodes = [
  { code: 'WAQID10', label: 'خصم 10%', type: 'percent', value: 10, minOrder: 200, active: true },
  { code: 'ALEX50', label: 'خصم 50 ج', type: 'fixed', value: 50, minOrder: 600, active: true },
];

test('addToCart adds item with size and addons and calculates unit price', () => {
  const lines = addToCart([], {
    item: sampleItem,
    qty: 1,
    size: { id: 'half', label: 'نص كيلو', price: 220 },
    addons: [
      { id: 'tahina', label: 'طحينة', price: 20 },
      { id: 'pepper', label: 'فلفل مشوي', price: 0 },
    ],
  });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].unitPrice, 240);
  assert.equal(lines[0].qty, 1);
});

test('addToCart rejects sold-out items', () => {
  const lines = addToCart([], { item: soldOutItem, qty: 2 });
  assert.equal(lines.length, 0);
});

test('addToCart merges identical item + options + note', () => {
  let lines = addToCart([], {
    item: sampleItem,
    qty: 1,
    size: { id: 'half', label: 'نص كيلو', price: 220 },
    note: 'بدون شطة',
  });
  lines = addToCart(lines, {
    item: sampleItem,
    qty: 2,
    size: { id: 'half', label: 'نص كيلو', price: 220 },
    note: 'بدون شطة',
  });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].qty, 3);
});

test('updateLineQty decrements and removes at zero', () => {
  let lines = addToCart([], { item: sampleItem, qty: 2 });
  const key = lines[0].key;
  lines = updateLineQty(lines, key, -1);
  assert.equal(lines[0].qty, 1);
  lines = updateLineQty(lines, key, -1);
  assert.equal(lines.length, 0);
});

test('removeLine deletes matching entry', () => {
  const lines = addToCart([], { item: sampleItem, qty: 1 });
  assert.equal(removeLine(lines, lines[0].key).length, 0);
});

test('free delivery threshold at 300 EGP works accurately', () => {
  const under = addToCart([], { item: { id: 'a', name: 'A', price: 220 }, qty: 1 });
  const underTotals = calculateCartTotals(under, { deliveryConfig, mode: 'delivery', zoneId: 'smouha' });
  assert.equal(underTotals.isFreeDelivery, false);
  assert.equal(underTotals.deliveryFee, 25);
  assert.equal(underTotals.remainingForFreeDelivery, 80);

  const exact = addToCart([], { item: { id: 'b', name: 'B', price: 300 }, qty: 1 });
  const exactTotals = calculateCartTotals(exact, { deliveryConfig, mode: 'delivery', zoneId: 'agami' });
  assert.equal(exactTotals.isFreeDelivery, true);
  assert.equal(exactTotals.deliveryFee, 0);
  assert.equal(exactTotals.remainingForFreeDelivery, 0);
  assert.equal(exactTotals.freeDeliveryProgress, 100);
});

test('pickup mode sets delivery fee to 0 and ignores minOrder', () => {
  const lines = addToCart([], { item: { id: 'bread', name: 'عيش', price: 20 }, qty: 1 });
  const totals = calculateCartTotals(lines, { deliveryConfig, mode: 'pickup' });
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.meetsMinOrder, true);
});

test('promo code evaluation validates percent, fixed, and minOrder', () => {
  assert.equal(evaluatePromoCode('INVALID', promoCodes, 500).reason, 'invalid');
  assert.equal(evaluatePromoCode('WAQID10', promoCodes, 150).reason, 'minOrder');

  const okPercent = evaluatePromoCode('waqid10', promoCodes, 300);
  assert.equal(okPercent.valid, true);
  assert.equal(okPercent.discount, 30);

  const okFixed = evaluatePromoCode('ALEX50', promoCodes, 650);
  assert.equal(okFixed.valid, true);
  assert.equal(okFixed.discount, 50);
});

test('getTenantStorageKey isolates storage keys per tenant safely', () => {
  assert.equal(getTenantStorageKey(CART_STORAGE_KEY, 'waqid'), `${CART_STORAGE_KEY}__waqid`);
  assert.equal(getTenantStorageKey(CART_STORAGE_KEY, 'seafood'), `${CART_STORAGE_KEY}__seafood`);
  assert.notEqual(
    getTenantStorageKey(CART_STORAGE_KEY, 'waqid'),
    getTenantStorageKey(CART_STORAGE_KEY, 'seafood')
  );
  assert.equal(getTenantStorageKey(CART_STORAGE_KEY, ''), CART_STORAGE_KEY);
});

test('freeDeliveryBasis defaults to afterDiscount so coupons cannot grant unearned free delivery', () => {
  const lines = addToCart([], { item: { id: 'grill', name: 'مشويات', price: 320 }, qty: 1 });

  // 320 - 10% (32) = 288 < 300 => NOT free delivery under afterDiscount (default)
  const afterDiscountTotals = calculateCartTotals(lines, {
    deliveryConfig,
    mode: 'delivery',
    zoneId: 'smouha',
    promoCode: 'WAQID10',
    promoCodes,
  });
  assert.equal(afterDiscountTotals.freeDeliveryBasis, 'afterDiscount');
  assert.equal(afterDiscountTotals.afterDiscount, 288);
  assert.equal(afterDiscountTotals.isFreeDelivery, false);
  assert.equal(afterDiscountTotals.deliveryFee, 25);
  assert.equal(afterDiscountTotals.remainingForFreeDelivery, 12);

  // Under subtotal basis, 320 >= 300 => free delivery
  const subtotalTotals = calculateCartTotals(lines, {
    deliveryConfig,
    mode: 'delivery',
    zoneId: 'smouha',
    promoCode: 'WAQID10',
    promoCodes,
    freeDeliveryBasis: 'subtotal',
  });
  assert.equal(subtotalTotals.isFreeDelivery, true);
  assert.equal(subtotalTotals.deliveryFee, 0);
});

test('remainingForMinOrder and freeDeliveryProgress reflect delivery rules accurately', () => {
  const smallLines = addToCart([], { item: { id: 'side', name: 'سلطة', price: 65 }, qty: 1 });
  const deliveryTotals = calculateCartTotals(smallLines, { deliveryConfig, mode: 'delivery' });
  assert.equal(deliveryTotals.meetsMinOrder, false);
  assert.equal(deliveryTotals.remainingForMinOrder, 35);

  const pickupTotals = calculateCartTotals(smallLines, { deliveryConfig, mode: 'pickup' });
  assert.equal(pickupTotals.meetsMinOrder, true);
  assert.equal(pickupTotals.remainingForMinOrder, 0);

  const discountedLines = addToCart([], { item: { id: 'grill', name: 'مشويات', price: 320 }, qty: 1 });
  const discountedTotals = calculateCartTotals(discountedLines, {
    deliveryConfig,
    mode: 'delivery',
    promoCode: 'WAQID10',
    promoCodes,
  });
  assert.equal(discountedTotals.freeDeliveryProgress, Math.round((288 / 300) * 100));
});

test('applied promo turns invalid when subtotal drops below promo minOrder', () => {
  let lines = addToCart([], { item: { id: 'kofta', name: 'كفتة', price: 120 }, qty: 2 });
  const before = calculateCartTotals(lines, {
    deliveryConfig,
    mode: 'delivery',
    promoCode: 'WAQID10',
    promoCodes,
  });
  assert.equal(before.promoResult.valid, true);
  assert.equal(before.discount, 24);

  lines = updateLineQty(lines, lines[0].key, -1);
  const after = calculateCartTotals(lines, {
    deliveryConfig,
    mode: 'delivery',
    promoCode: 'WAQID10',
    promoCodes,
  });
  assert.equal(after.promoResult.valid, false);
  assert.equal(after.promoResult.reason, 'minOrder');
  assert.equal(after.discount, 0);
});

