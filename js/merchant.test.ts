import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  addMerchantItem,
  applyMerchantBusinessPatch,
  applyMerchantItemPatch,
  applyMerchantSizePricePatch,
  buildDemoShareUrl,
  buildMerchantHubUrl,
  buildQrTargetUrl,
  computeMerchantStats,
  removeMerchantItem,
  serializeConfigForDownload,
  validateMerchantConfig,
} from './merchant.js';

function readWaqid() {
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'config.json'), 'utf8'));
}

test('buildQrTargetUrl attaches utm_source, table number, and #menu anchor cleanly', () => {
  const url = buildQrTargetUrl('https://waqid-alex.netlify.app/', {
    table: '5',
    source: 'qr_table',
  });
  assert.equal(url, 'https://waqid-alex.netlify.app/?utm_source=qr_table&table=5#menu');

  const noTable = buildQrTargetUrl('https://waqid-alex.netlify.app/?table=9', {
    table: '',
    source: 'qr_flyer',
  });
  assert.equal(noTable, 'https://waqid-alex.netlify.app/?utm_source=qr_flyer#menu');
});

test('applyMerchantItemPatch updates item price, soldOut, and syncs first size price immutably', () => {
  const cfg = readWaqid();
  const originalFirstPrice = cfg.menu.items[0].price;
  const updated = applyMerchantItemPatch(cfg, cfg.menu.items[0].id, {
    price: 250,
    soldOut: true,
    name: 'كفتة بلدي مشوية',
  });

  assert.equal(cfg.menu.items[0].price, originalFirstPrice);
  assert.equal(updated.menu.items[0].price, 250);
  assert.equal(updated.menu.items[0].sizes?.[0]?.price, 250);
  assert.equal(updated.menu.items[0].soldOut, true);
  assert.equal(updated.menu.items[0].name, 'كفتة بلدي مشوية');
});

test('addMerchantItem and removeMerchantItem add and delete items safely', () => {
  const cfg = readWaqid();
  const initialCount = cfg.menu.items.length;
  const added = addMerchantItem(cfg, {
    name: 'حواوشي إسكندراني',
    price: 95,
    categoryId: 'grill',
    desc: 'على الفحم مع جبنة',
  });

  assert.equal(added.menu.items.length, initialCount + 1);
  assert.equal(added.menu.items[0].name, 'حواوشي إسكندراني');
  assert.equal(added.menu.items[0].price, 95);

  const removed = removeMerchantItem(added, added.menu.items[0].id);
  assert.equal(removed.menu.items.length, initialCount);
});

test('applyMerchantBusinessPatch sanitizes whatsapp and delivery thresholds', () => {
  const cfg = readWaqid();
  const updated = applyMerchantBusinessPatch(cfg, {
    name: 'وقيد ستانلي',
    whatsapp: '+20 100-555-7777',
    deliveryFee: 35,
    freeOver: 350,
  });

  assert.equal(updated.business.name, 'وقيد ستانلي');
  assert.equal(updated.business.whatsapp, '201005557777');
  assert.equal(updated.delivery.fee, 35);
  assert.equal(updated.delivery.freeOver, 350);

  const parsed = JSON.parse(serializeConfigForDownload(updated));
  assert.equal(parsed.business.name, 'وقيد ستانلي');
});

test('applyMerchantSizePricePatch updates individual size price and syncs min base price', () => {
  const cfg = readWaqid();
  const multiSizeItem = cfg.menu.items.find(
    (item: { sizes?: Array<{ id: string; price: number }> }) =>
      Array.isArray(item.sizes) && item.sizes.length >= 2
  );
  assert.ok(multiSizeItem, 'Expected at least one multi-size item in config.json');

  const secondSize = multiSizeItem.sizes[1];
  const updated = applyMerchantSizePricePatch(cfg, multiSizeItem.id, secondSize.id, 99);
  const patchedItem = updated.menu.items.find((i: { id: string }) => i.id === multiSizeItem.id)!;

  assert.equal(patchedItem.sizes?.[1]?.price, 99);
  assert.equal(patchedItem.price, 99);
  // Original stays immutable
  assert.notEqual(multiSizeItem.sizes[1].price, 99);
});

test('buildDemoShareUrl and buildQrTargetUrl encode demo and theme cleanly and strip hub', () => {
  const shareUrl = buildDemoShareUrl('https://smh.example.com/?hub=smh#smh', 'seafood', 'alex-sea');
  assert.equal(shareUrl, 'https://smh.example.com/?demo=seafood&theme=alex-sea');

  const qrUrl = buildQrTargetUrl('https://smh.example.com/?hub=smh', {
    demo: 'seafood',
    theme: 'alex-sea',
    table: '7',
    source: 'qr_table',
  });
  assert.equal(
    qrUrl,
    'https://smh.example.com/?demo=seafood&theme=alex-sea&utm_source=qr_table&table=7#menu'
  );
});

test('buildDemoShareUrl and buildQrTargetUrl preserve dynamic specialties, venue, and brand', () => {
  const comboShare = buildDemoShareUrl('https://smh.example.com/preview?hub=smh', 'waqid', 'dark-grill', {
    specialties: ['waqid', 'burger', 'crepe'],
    venue: 'both',
    brand: 'كبابجي ميامي',
  });
  const parsedShare = new URL(comboShare);
  assert.equal(parsedShare.searchParams.get('demo'), 'waqid');
  assert.equal(parsedShare.searchParams.get('specialties'), 'waqid,burger,crepe');
  assert.equal(parsedShare.searchParams.get('venue'), 'both');
  assert.equal(parsedShare.searchParams.get('brand'), 'كبابجي ميامي');
  assert.equal(parsedShare.searchParams.get('theme'), 'dark-grill');
  assert.equal(parsedShare.searchParams.get('hub'), null);

  const comboQr = buildQrTargetUrl('https://smh.example.com/preview?hub=smh', {
    demo: 'waqid',
    theme: 'dark-grill',
    specialties: ['waqid', 'burger'],
    venue: 'both',
    brand: 'كبابجي ميامي',
    table: '4',
    source: 'qr_table',
  });
  const parsedQr = new URL(comboQr);
  assert.equal(parsedQr.searchParams.get('demo'), 'waqid');
  assert.equal(parsedQr.searchParams.get('specialties'), 'waqid,burger');
  assert.equal(parsedQr.searchParams.get('venue'), 'both');
  assert.equal(parsedQr.searchParams.get('brand'), 'كبابجي ميامي');
  assert.equal(parsedQr.searchParams.get('table'), '4');
  assert.equal(parsedQr.searchParams.get('utm_source'), 'qr_table');
  assert.equal(parsedQr.searchParams.get('hub'), null);
  assert.equal(parsedQr.hash, '#menu');
});

test('buildMerchantHubUrl builds direct links for SMH agency and client merchant views', () => {
  assert.equal(
    buildMerchantHubUrl('https://smh.example.com/', 'seafood', 'merchant'),
    'https://smh.example.com/?hub=merchant&demo=seafood'
  );
  assert.equal(
    buildMerchantHubUrl('https://smh.example.com/?demo=cafe', 'waqid', 'smh'),
    'https://smh.example.com/?hub=smh'
  );
});

test('validateMerchantConfig accepts valid configs and reports clear Arabic errors for invalid imports', () => {
  const cfg = readWaqid();
  const ok = validateMerchantConfig(cfg);
  assert.equal(ok.valid, true);
  assert.equal(ok.errors.length, 0);
  assert.ok(ok.config);

  const bad = validateMerchantConfig({
    business: { name: '', whatsapp: '123' },
    theme: { preset: 'missing', presets: {} },
    hero: { headline: '' },
    menu: { categories: [], items: [{ id: 'x', price: 'not-a-number' }] },
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 4);
  assert.equal(bad.config, null);
});

test('computeMerchantStats and applyMerchantBusinessPatch/ItemPatch update images and site fields immutably', () => {
  const cfg = readWaqid();
  const stats = computeMerchantStats(cfg);
  assert.equal(stats.totalItems, cfg.menu.items.length);
  assert.equal(stats.availableItems + stats.soldOutItems, stats.totalItems);
  assert.equal(stats.itemsWithImage + stats.itemsMissingImage, stats.totalItems);

  const updated = applyMerchantBusinessPatch(cfg, {
    heroHeadline: 'عنوان تجريبي جديد',
    heroImage: 'data:image/webp;base64,AAA',
    branchAddress: 'سموحة — شارع فوزي معاذ',
    workingHoursDisplay: 'يومياً 1 ظ - 2 ص',
    themePreset: 'alex-sea',
  });
  assert.equal(updated.hero.headline, 'عنوان تجريبي جديد');
  assert.equal(updated.hero.image, 'data:image/webp;base64,AAA');
  assert.equal(updated.business.branchAddress, 'سموحة — شارع فوزي معاذ');
  assert.equal(updated.business.workingHours.display, 'يومياً 1 ظ - 2 ص');
  assert.equal(updated.theme.preset, 'alex-sea');
  assert.notEqual(cfg.hero.headline, 'عنوان تجريبي جديد');

  const imgItem = applyMerchantItemPatch(updated, updated.menu.items[0].id, {
    image: 'data:image/webp;base64,BBB',
    featured: true,
  });
  assert.equal(imgItem.menu.items[0].image, 'data:image/webp;base64,BBB');
  assert.equal(imgItem.menu.items[0].featured, true);
});
