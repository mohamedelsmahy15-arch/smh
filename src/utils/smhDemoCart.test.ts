import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterDemoMenuItems,
  formatLiveClock,
  getDemoItemsForCategory,
  getDemoItemsForSubTab,
  getSearchableItemsForSelection,
  getSearchableItemsForSession,
  getSpecialtiesForVenueMode,
  toggleSpecialtySelection,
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

test('all 8 Alexandria specialties including burger and crepe/shawarma load cleanly', () => {
  const restSpecs = getSpecialtiesForVenueMode('restaurant').map((s) => s.key);
  assert.deepEqual(restSpecs, ['waqid', 'burger', 'crepe', 'pizza', 'crispy', 'seafood']);

  const cafeSpecs = getSpecialtiesForVenueMode('cafe').map((s) => s.key);
  assert.deepEqual(cafeSpecs, ['cafe', 'gelato']);

  assert.ok(getDemoItemsForCategory('burger').length >= 3);
  assert.ok(getDemoItemsForCategory('crepe').length >= 3);
  assert.ok(getDemoItemsForCategory('pizza').length >= 3);
  assert.ok(getDemoItemsForCategory('crispy').length >= 3);

  const comboCafeItems = getDemoItemsForSubTab('burger', 'cafe', 'both');
  assert.ok(comboCafeItems.length >= 2);
  assert.equal(comboCafeItems[0].category, 'cafe');

  const restaurantOnlyCafeTab = getDemoItemsForSubTab('burger', 'cafe', 'restaurant');
  assert.equal(restaurantOnlyCafeTab.length, 0);
});

test('in-phone search works across combined restaurant+cafe menu and normalizes Arabic characters', () => {
  const comboPool = getSearchableItemsForSession('burger', 'both');
  assert.ok(comboPool.some((i) => i.category === 'burger'));
  assert.ok(comboPool.some((i) => i.category === 'cafe'));

  // Alef/hamza normalization: "ايس" matches "آيس سبانش لاتيه"
  const latteHits = filterDemoMenuItems(comboPool, 'ايس');
  assert.equal(latteHits.length, 1);
  assert.equal(latteHits[0].id, 'cafe-spanish-latte');

  // Teh marbuta normalization: "جبنه" or "مشروم"
  const mushroomHits = filterDemoMenuItems(comboPool, 'مشروم');
  assert.equal(mushroomHits.length, 1);
  assert.equal(mushroomHits[0].id, 'burger-truffle');

  // English search
  const smashHits = filterDemoMenuItems(comboPool, 'smash');
  assert.equal(smashHits.length, 1);

  // Empty query returns full list
  assert.equal(filterDemoMenuItems(comboPool, '   ').length, comboPool.length);

  // Non-matching query returns empty array
  assert.equal(filterDemoMenuItems(comboPool, 'xyz999').length, 0);
});

test('live clock formatter and agency inquiry builder work accurately', () => {
  assert.equal(formatLiveClock(new Date('2026-12-26T00:05:00')), '12:05');
  assert.equal(formatLiveClock(new Date('2026-12-26T15:30:00')), '3:30');
  assert.equal(formatLiveClock(new Date('2026-12-26T09:08:00')), '9:08');

  const inquiryAr = buildAgencyInquiryFromDemo({
    brandName: 'سماش هاوس',
    venueMode: 'both',
    specialtyLabel: 'برجر',
    specialtyLabels: ['برجر', 'بيتزا'],
    lang: 'ar',
  });
  assert.match(inquiryAr, /سماش هاوس/);
  assert.match(inquiryAr, /مطعم وكافيه/);
  assert.match(inquiryAr, /برجر \+ بيتزا/);
});

test('multi-select specialty toggle enforces max 3, keeps at least 1, and merges search pool', () => {
  // Never drops below 1 selection
  const single = toggleSpecialtySelection(['waqid'], 'waqid');
  assert.deepEqual(single.next, ['waqid']);
  assert.equal(single.hitLimit, false);
  assert.equal(single.hitMin, true);

  // Add second and third
  const two = toggleSpecialtySelection(['waqid'], 'pizza');
  assert.deepEqual(two.next, ['waqid', 'pizza']);
  const three = toggleSpecialtySelection(two.next, 'burger');
  assert.deepEqual(three.next, ['waqid', 'pizza', 'burger']);
  assert.equal(three.hitLimit, false);

  // Fourth is blocked cleanly with hitLimit = true
  const fourth = toggleSpecialtySelection(three.next, 'crepe');
  assert.deepEqual(fourth.next, ['waqid', 'pizza', 'burger']);
  assert.equal(fourth.hitLimit, true);

  // Removing one works cleanly
  const removed = toggleSpecialtySelection(three.next, 'pizza');
  assert.deepEqual(removed.next, ['waqid', 'burger']);

  // Combined search pool includes all selected specialties + cafe corner when mode is both
  const multiPool = getSearchableItemsForSelection(['burger', 'pizza'], 'both');
  assert.ok(multiPool.some((i) => i.category === 'burger'));
  assert.ok(multiPool.some((i) => i.category === 'pizza'));
  assert.ok(multiPool.some((i) => i.category === 'cafe'));
  assert.equal(filterDemoMenuItems(multiPool, 'بيبروني').length, 1);
  assert.equal(filterDemoMenuItems(multiPool, 'سماش').length, 1);
  assert.equal(filterDemoMenuItems(multiPool, 'لاتيه').length, 1);
});

test('empty cart preview shows helpful prompt and price formatting respects language', () => {
  const emptyAr = buildDemoWhatsAppOrderPreview({ brandName: 'وقيد', cart: [], lang: 'ar' });
  assert.match(emptyAr, /أضف صنفاً/);
  assert.equal(formatDemoPrice(340, 'ar'), '340 ج.م');
  assert.equal(formatDemoPrice(340, 'en'), '340 EGP');
});

test('smart upsells match cart specialty, never mix savory with cafe, and free delivery bar unlocks cleanly', async () => {
  const {
    DEFAULT_HERO_SPECIALTY,
    DEMO_FREE_DELIVERY_THRESHOLD,
    DEMO_MENU_ITEMS,
    getSmartUpsellsForCart,
  } = await import('../data/smhDemoMenuData');
  const { getDemoFreeDeliveryProgress } = await import('./smhDemoCart');

  assert.equal(DEFAULT_HERO_SPECIALTY, 'burger');
  assert.equal(DEMO_FREE_DELIVERY_THRESHOLD, 350);

  // Every specialty has at least 5 balanced items
  for (const key of ['waqid', 'burger', 'crepe', 'pizza', 'crispy', 'seafood', 'cafe', 'gelato'] as const) {
    assert.ok(getDemoItemsForCategory(key).length >= 5, `${key} should have >= 5 items`);
  }

  // Lamb chops and Arabic shawarma meal are main dishes, never side upsells
  assert.equal(DEMO_MENU_ITEMS.find((i) => i.id === 'waqid-chops')?.subTab, 'main');
  assert.equal(DEMO_MENU_ITEMS.find((i) => i.id === 'crepe-arabic-meal')?.subTab, 'main');

  // "both" venue mode allows selecting gelato too
  const bothSpecs = getSpecialtiesForVenueMode('both').map((s) => s.key);
  assert.ok(bothSpecs.includes('gelato'));
  assert.ok(bothSpecs.includes('seafood'));

  // Seafood cart suggests tahina/cola/rice — never lamb chops or coffee
  const seafoodUpsells = getSmartUpsellsForCart(['seafood-sea-bass'], ['seafood'], 3);
  assert.ok(seafoodUpsells.some((i) => i.id === 'seafood-tahina' || i.id === 'seafood-cola'));
  assert.ok(!seafoodUpsells.some((i) => i.id === 'waqid-chops'));

  // Burger cart suggests ketchup dips & cola & fries
  const burgerUpsells = getSmartUpsellsForCart(['burger-smash'], ['burger'], 3);
  assert.ok(burgerUpsells.some((i) => i.id === 'burger-dips'));
  assert.ok(burgerUpsells.some((i) => i.id === 'burger-cola'));

  // Pure cafe cart never suggests savory dips or cola
  const cafeUpsells = getSmartUpsellsForCart(['cafe-spanish-latte'], ['cafe', 'waqid'], 3);
  assert.ok(cafeUpsells.every((i) => i.category === 'cafe'));

  // Free delivery progress bar math + WhatsApp line
  const before = getDemoFreeDeliveryProgress(290, 350);
  assert.equal(before.unlocked, false);
  assert.equal(before.remaining, 60);
  assert.equal(before.progressPct, 83);

  const after = getDemoFreeDeliveryProgress(360, 350);
  assert.equal(after.unlocked, true);
  assert.equal(after.remaining, 0);
  assert.equal(after.progressPct, 100);

  const seaBass = DEMO_MENU_ITEMS.find((i) => i.id === 'seafood-sea-bass')!;
  const tahina = DEMO_MENU_ITEMS.find((i) => i.id === 'seafood-tahina')!;
  const cola = DEMO_MENU_ITEMS.find((i) => i.id === 'seafood-cola')!;
  let cart = addItemToDemoCart([], seaBass);
  cart = addItemToDemoCart(cart, tahina);
  cart = addItemToDemoCart(cart, cola);
  const waUnlocked = buildDemoWhatsAppOrderPreview({
    brandName: 'مرسى بحري',
    cart,
    lang: 'ar',
    orderType: 'delivery',
    freeDeliveryThreshold: 350,
  });
  assert.match(waUnlocked, /التوصيل: مجاني/);
});

test('honest midnight countdown, campaign bundle builder, branch/source/pre-order WhatsApp lines', async () => {
  const {
    DEMO_BRANCHES,
    buildCampaignDemoOffer,
    getHonestEndOfDayCountdown,
  } = await import('./smhDemoCart');

  assert.ok(DEMO_BRANCHES.length >= 5);
  assert.ok(DEMO_BRANCHES.some((b) => b.id === 'raml' && b.label.ar === 'محطة الرمل'));
  assert.ok(DEMO_BRANCHES.every((b) => b.pickupMin > 0 && b.etaMin > 0));

  const midDay = new Date(2026, 11, 30, 20, 0, 0);
  const cMid = getHonestEndOfDayCountdown(midDay, 'ar');
  assert.equal(cMid.hours, 3);
  assert.equal(cMid.isLastHour, false);
  assert.match(cMid.label, /ساعة/);

  const lateNight = new Date(2026, 11, 30, 23, 25, 0);
  const cLate = getHonestEndOfDayCountdown(lateNight, 'ar');
  assert.equal(cLate.isLastHour, true);
  assert.match(cLate.label, /دقيقة/);

  const grillItems = getDemoItemsForCategory('waqid');
  const offer = buildCampaignDemoOffer(grillItems, 'waqid', 'ar');
  assert.ok(offer !== null);
  assert.ok(offer!.offerPrice < offer!.originalPrice);
  assert.equal(offer!.savings, offer!.originalPrice - offer!.offerPrice);
  assert.ok(offer!.contents.length >= 2);
  assert.ok(offer!.contents.every((c) => typeof c.image === 'string' && c.image.length > 0));
  assert.ok(offer!.upsells.length <= 3);
  assert.equal(offer!.sourceCode, 'ad-waqid-duo');

  const { buildCampaignDemoOffersList } = await import('./smhDemoCart');
  const offersList = buildCampaignDemoOffersList(grillItems, 'waqid', 'ar');
  assert.ok(offersList.length >= 2, 'Should generate at least 2 swappable offers for a single specialty');
  const uniqueIds = new Set(offersList.map((o) => o.id));
  assert.equal(uniqueIds.size, offersList.length);
  assert.ok(offersList.every((o) => o.offerPrice < o.originalPrice && o.savings > 0));
  assert.ok(offersList.every((o) => o.shortLabel.ar.length > 0 && o.shortLabel.en.length > 0));

  const cart = addItemToDemoCart([], offer!.bundleItem);
  const waMsg = buildDemoWhatsAppOrderPreview({
    brandName: 'وقيد',
    cart,
    lang: 'ar',
    orderType: 'delivery',
    branchName: 'سموحة',
    sourceCode: offer!.sourceCode,
    isPreOrder: true,
  });
  assert.match(waMsg, /طلب مسبق/);
  assert.match(waMsg, /الفرع: سموحة/);
  assert.match(waMsg, /كاش عند الاستلام/);
  assert.match(waMsg, /كود المصدر: ad-waqid-duo/);
});
