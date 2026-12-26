import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeEgyptianWhatsAppNumber,
  isValidEgyptianMobile,
  parseUtmParams,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
} from './whatsapp.js';

test('normalizeEgyptianWhatsAppNumber converts local to 20 without leading 0', () => {
  assert.equal(normalizeEgyptianWhatsAppNumber('01012345678'), '201012345678');
  assert.equal(normalizeEgyptianWhatsAppNumber('+20 12 3456 7890'), '201234567890');
  assert.equal(normalizeEgyptianWhatsAppNumber('00201112345678'), '201112345678');
  assert.equal(normalizeEgyptianWhatsAppNumber('201000000000'), '201000000000');
});

test('isValidEgyptianMobile accepts valid prefixes and rejects invalid numbers', () => {
  assert.equal(isValidEgyptianMobile('01012345678'), true);
  assert.equal(isValidEgyptianMobile('01112345678'), true);
  assert.equal(isValidEgyptianMobile('01212345678'), true);
  assert.equal(isValidEgyptianMobile('01512345678'), true);
  assert.equal(isValidEgyptianMobile('+201012345678'), true);
  assert.equal(isValidEgyptianMobile('01312345678'), false);
  assert.equal(isValidEgyptianMobile('01012345'), false);
  assert.equal(isValidEgyptianMobile('abc'), false);
});

test('parseUtmParams extracts standard campaign keys', () => {
  const utm = parseUtmParams('?utm_source=instagram&utm_medium=story&utm_campaign=ramadan&foo=bar');
  assert.deepEqual(utm, {
    utm_source: 'instagram',
    utm_medium: 'story',
    utm_campaign: 'ramadan',
  });
});

test('buildWhatsAppOrderMessage formats customer, items, totals and UTM cleanly', () => {
  const msg = buildWhatsAppOrderMessage({
    config: {
      business: { name: 'وقيد', currencyLabel: 'ج' },
      delivery: { paymentMethods: [{ id: 'cash', label: 'كاش عند الاستلام' }] },
      whatsapp: { headerTitle: 'طلب جديد', includeUtm: true, labels: {} },
    },
    lines: [
      {
        name: 'كفتة بلدي',
        qty: 2,
        unitPrice: 240,
        size: { label: 'نص كيلو' },
        addons: [{ label: 'طحينة', price: 20 }],
        note: 'بدون شطة',
      },
    ],
    totals: {
      subtotal: 480,
      discount: 48,
      promoResult: { promo: { code: 'WAQID10' } },
      deliveryFee: 0,
      zone: { name: 'سموحة' },
      total: 432,
    },
    form: {
      mode: 'delivery',
      name: 'محمد',
      phone: '01012345678',
      address: 'شارع فوزي معاذ',
      payment: 'cash',
      note: 'الدور الثالث',
    },
    utm: { utm_source: 'facebook', utm_campaign: 'alex_grill' },
  });

  assert.match(msg, /وقيد/);
  assert.match(msg, /محمد/);
  assert.match(msg, /سموحة/);
  assert.match(msg, /كفتة بلدي × 2 = 480 ج/);
  assert.match(msg, /WAQID10/);
  assert.match(msg, /مجاني/);
  assert.match(msg, /432 ج/);
  assert.match(msg, /facebook \/ alex_grill/);
});

test('buildWhatsAppUrl uses wa.me with encoded text and 20 prefix', () => {
  const url = buildWhatsAppUrl('01012345678', 'أهلاً وقيد');
  assert.ok(url.startsWith('https://wa.me/201012345678?text='));
  assert.ok(url.includes(encodeURIComponent('أهلاً وقيد')));
});
