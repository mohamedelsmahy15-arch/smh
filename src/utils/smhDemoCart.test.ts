import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBrandMonogram,
  getDemoItemsForCategory,
  getDemoItemsForSubTab,
  getSpecialtiesForVenueMode,
} from '../data/smhDemoMenuData';
import {
  addItemToDemoCart,
  buildAgencyInquiryFromDemo,
  buildDemoWhatsAppOrderPreview,
  clearDemoCart,
  formatDemoPrice,
  getDemoCartCount,
  getDemoCartTotal,
  removeDemoCartItem,
  updateDemoCartQuantity,
} from './smhDemoCart';

test('demo cart adds, increments, decrements, removes, and clears items cleanly', () => {
  const grillItems = getDemoItemsForCategory('waqid');
  const kofta = grillItems[0];
  const kebab = grillItems[1];

  let cart = addItemToDemoCart([], kofta);
  cart = addItemToDemoCart(cart, kofta);
  cart = addItemToDemoCart(cart, kebab);

  assert.equal(getDemoCartCount(cart), 3);
  assert.equal(getDemoCartTotal(cart), kofta.price * 2 + kebab.price);

  cart = updateDemoCartQuantity(cart, kofta.id, -1);
  assert.equal(getDemoCartCount(cart), 2);
  assert.equal(getDemoCartTotal(cart), kofta.price + kebab.price);

  cart = updateDemoCartQuantity(cart, kofta.id, -1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].item.id, kebab.id);

  cart = removeDemoCartItem(cart, kebab.id);
  assert.equal(cart.length, 0);

  cart = addItemToDemoCart(cart, kofta);
  assert.equal(clearDemoCart().length, 0);
});

test('buildDemoWhatsAppOrderPreview includes brand, items, unit prices, total, and optional customer details', () => {
  const cafeItems = getDemoItemsForCategory('cafe');
  let cart = addItemToDemoCart([], cafeItems[0]);
  cart = addItemToDemoCart(cart, cafeItems[0]);
  cart = addItemToDemoCart(cart, cafeItems[1]);

  const msgAr = buildDemoWhatsAppOrderPreview({
    brandName: 'كافيه البحر',
    cart,
    lang: 'ar',
    customerName: 'أحمد',
    orderType: 'delivery',
    addressOrNote: 'سموحة',
  });

  assert.match(msgAr, /كافيه البحر/);
  assert.match(msgAr, /2× آيس سبانش لاتيه/);
  assert.match(msgAr, /95 ج\.م/);
  assert.match(msgAr, /270 ج\.م/);
  assert.match(msgAr, /الاسم: أحمد/);
  assert.match(msgAr, /توصيل \(دليفري\)/);
  assert.match(msgAr, /سموحة/);
  assert.match(msgAr, /معاينة تجريبية/);

  const msgEn = buildDemoWhatsAppOrderPreview({
    brandName: 'Sea Breeze Cafe',
    cart,
    lang: 'en',
    orderType: 'pickup',
  });
  assert.match(msgEn, /Sea Breeze Cafe/);
  assert.match(msgEn, /Method: Branch Pickup/);
  assert.match(msgEn, /Total: 270 EGP/);
  assert.match(msgEn, /no real order was sent/i);
});

test('new pizza and crispy specialties and combined cafe mode work correctly', () => {
  const restSpecs = getSpecialtiesForVenueMode('restaurant').map((s) => s.key);
  assert.deepEqual(restSpecs, ['waqid', 'pizza', 'crispy', 'seafood']);

  const cafeSpecs = getSpecialtiesForVenueMode('cafe').map((s) => s.key);
  assert.deepEqual(cafeSpecs, ['cafe', 'gelato']);

  const pizzaItems = getDemoItemsForCategory('pizza');
  const crispyItems = getDemoItemsForCategory('crispy');
  assert.ok(pizzaItems.length >= 3);
  assert.ok(crispyItems.length >= 3);

  const comboCafeItems = getDemoItemsForSubTab('pizza', 'cafe', 'both');
  assert.ok(comboCafeItems.length >= 2);
  assert.equal(comboCafeItems[0].category, 'cafe');

  const restaurantOnlyCafeTab = getDemoItemsForSubTab('pizza', 'cafe', 'restaurant');
  assert.equal(restaurantOnlyCafeTab.length, 0);
});

test('brand monogram and agency inquiry builder produce clean localized outputs', () => {
  assert.equal(getBrandMonogram('مطعم النيل'), 'ن');
  assert.equal(getBrandMonogram('فرن نابولي إسكندرية'), 'ن');
  assert.equal(getBrandMonogram('Napoli Oven'), 'NO');
  assert.equal(getBrandMonogram(''), 'SM');

  const inquiryAr = buildAgencyInquiryFromDemo({
    brandName: 'فرن نابولي',
    venueMode: 'both',
    specialtyLabel: 'بيتزا',
    lang: 'ar',
  });
  assert.match(inquiryAr, /فرن نابولي/);
  assert.match(inquiryAr, /مطعم وكافيه/);
  assert.match(inquiryAr, /بيتزا/);

  const inquiryEn = buildAgencyInquiryFromDemo({
    brandName: 'Crunchy Bite',
    venueMode: 'restaurant',
    specialtyLabel: 'Crispy Chicken',
    lang: 'en',
  });
  assert.match(inquiryEn, /Crunchy Bite/);
  assert.match(inquiryEn, /Restaurant/);
  assert.match(inquiryEn, /Crispy Chicken/);
});

test('empty cart preview shows helpful prompt and price formatting respects language', () => {
  const emptyAr = buildDemoWhatsAppOrderPreview({ brandName: 'وقيد', cart: [], lang: 'ar' });
  assert.match(emptyAr, /أضف صنفاً/);
  assert.equal(formatDemoPrice(340, 'ar'), '340 ج.م');
  assert.equal(formatDemoPrice(340, 'en'), '340 EGP');
});
