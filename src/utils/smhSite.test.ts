import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInquiryMessage,
  buildPackageWhatsAppMessage,
  buildPreviewUrl,
  buildSmhWhatsAppUrl,
  formatWhatsAppIntlPhone,
  parseRouteState,
  validateSmhInquiryForm,
} from './smhSite';

test('parseRouteState opens landing page by default on root', () => {
  const state = parseRouteState('/', '');
  assert.equal(state.view, 'landing');
  assert.equal(state.sample, 'waqid');
  assert.equal(state.tier, null);
});

test('parseRouteState routes /preview and query params to interactive preview', () => {
  const byPath = parseRouteState('/preview', '?demo=cafe&tier=launch');
  assert.equal(byPath.view, 'preview');
  assert.equal(byPath.sample, 'cafe');
  assert.equal(byPath.tier, 'launch');

  const byChallenge = parseRouteState('/', '?demo=seafood&challenge=1');
  assert.equal(byChallenge.view, 'preview');
  assert.equal(byChallenge.sample, 'seafood');
  assert.equal(byChallenge.startChallenge, true);

  const byHub = parseRouteState('/', '?hub=merchant');
  assert.equal(byHub.view, 'preview');
  assert.equal(byHub.openHub, true);
  assert.equal(byHub.hubRole, 'merchant');
});

test('parseRouteState falls back safely on invalid demo or tier values', () => {
  const state = parseRouteState('/preview', '?demo=unknown&tier=gold');
  assert.equal(state.view, 'preview');
  assert.equal(state.sample, 'waqid');
  assert.equal(state.tier, null);
});

test('buildPreviewUrl constructs clean shareable preview links', () => {
  const url = buildPreviewUrl({ sample: 'waqid', tier: 'smart', challenge: true });
  assert.equal(url, '/preview?demo=waqid&tier=smart&challenge=1');

  const withBrand = buildPreviewUrl({
    sample: 'cafe',
    tier: 'smart',
    challenge: true,
    brand: '  كافيه البحر  ',
  });
  assert.equal(withBrand, '/preview?demo=cafe&tier=smart&challenge=1&brand=%D9%83%D8%A7%D9%81%D9%8A%D9%87+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1');

  const parsed = parseRouteState('/preview', '?demo=cafe&tier=smart&challenge=1&brand=%D9%83%D8%A7%D9%81%D9%8A%D9%87+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1');
  assert.equal(parsed.brand, 'كافيه البحر');
  assert.equal(parsed.pageMode, 'full');

  const campaignUrl = buildPreviewUrl({
    sample: 'waqid',
    specialties: ['burger', 'pizza'],
    venue: 'restaurant',
    brand: 'سماش هاوس',
    mode: 'campaign',
  });
  assert.match(campaignUrl, /mode=campaign/);
  const parsedCampaign = parseRouteState(
    campaignUrl.split('?')[0],
    `?${campaignUrl.split('?')[1]}`
  );
  assert.equal(parsedCampaign.view, 'preview');
  assert.equal(parsedCampaign.pageMode, 'campaign');
  assert.deepEqual(parsedCampaign.specialties, ['burger', 'pizza']);
  assert.equal(parsedCampaign.brand, 'سماش هاوس');

  const bareCampaign = parseRouteState('/', '?mode=campaign');
  assert.equal(bareCampaign.view, 'preview');
  assert.equal(bareCampaign.pageMode, 'campaign');
  assert.equal(bareCampaign.appTab, 'menu');

  const offersUrl = buildPreviewUrl({
    sample: 'waqid',
    specialties: ['burger'],
    mode: 'campaign',
    appTab: 'offers',
  });
  assert.match(offersUrl, /tab=offers/);
  const parsedOffers = parseRouteState(
    offersUrl.split('?')[0],
    `?${offersUrl.split('?')[1]}`
  );
  assert.equal(parsedOffers.pageMode, 'campaign');
  assert.equal(parsedOffers.appTab, 'offers');
  assert.equal(parsedOffers.appearance, 'dark');

  const lightUrl = buildPreviewUrl({
    sample: 'waqid',
    specialties: ['burger'],
    mode: 'campaign',
    appTab: 'offers',
    appearance: 'light',
  });
  assert.match(lightUrl, /appearance=light/);
  const parsedLight = parseRouteState(
    lightUrl.split('?')[0],
    `?${lightUrl.split('?')[1]}`
  );
  assert.equal(parsedLight.appearance, 'light');
});

test('formatWhatsAppIntlPhone converts local Egyptian mobile format to 20...', () => {
  assert.equal(formatWhatsAppIntlPhone('01024235205'), '201024235205');
  assert.equal(formatWhatsAppIntlPhone('201024235205'), '201024235205');
});

test('buildSmhWhatsAppUrl targets official centralized SMH number', () => {
  const url = buildSmhWhatsAppUrl('مرحبا');
  assert.ok(url.startsWith('https://wa.me/201024235205?text='));
});

test('validateSmhInquiryForm rejects empty required fields and invalid phone', () => {
  const invalid = validateSmhInquiryForm(
    {
      name: 'ا',
      businessName: '',
      businessType: 'مطعم',
      phone: '123',
      packageId: 'smart',
      note: '',
    },
    'ar'
  );
  assert.ok(invalid.name);
  assert.ok(invalid.businessName);
  assert.ok(invalid.phone);

  const valid = validateSmhInquiryForm(
    {
      name: 'أحمد علي',
      businessName: 'مطعم البحر',
      businessType: 'أسماك',
      phone: '01012345678',
      packageId: 'smart',
      note: 'عايز أبدأ الأسبوع ده',
    },
    'ar'
  );
  assert.equal(Object.keys(valid).length, 0);
});

test('buildInquiryMessage and buildPackageWhatsAppMessage include accurate pricing context', () => {
  const msgAr = buildInquiryMessage(
    {
      name: 'أحمد',
      businessName: 'كافيه الندى',
      businessType: 'كافيه',
      phone: '',
      packageId: 'launch',
      note: '',
    },
    'ar'
  );
  assert.match(msgAr, /SMH Launch \(2,000 – 2,500 ج\.م\)/);
  assert.match(msgAr, /كافيه الندى/);

  const smartEn = buildPackageWhatsAppMessage('smart', 'en');
  assert.match(smartEn, /3,800 – 4,900 EGP/);
});
