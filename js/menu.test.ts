import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeText,
  filterMenuItems,
  groupMenuByCategory,
  getFeaturedItems,
  canAddItem,
  getDisplayPrice,
  getPriceMeta,
  getComplementaryItems,
  getAlternativeItems,
} from './menu.js';

const categories = [
  { id: 'grill', name: 'المشاوي' },
  { id: 'mezze', name: 'المقبلات' },
];

const items = [
  { id: 'kofta', categoryId: 'grill', name: 'كفتة بلدي', desc: 'لحمة مفرومة', price: 220, featured: true, soldOut: false, sizes: [{ id: 'q', label: 'ربع', price: 120 }, { id: 'h', label: 'نص', price: 220 }], addons: [{ id: 't', label: 'طحينة', price: 15 }] },
  { id: 'kebab', categoryId: 'grill', name: 'كباب لحم', desc: 'ضاني مشوي', price: 320, featured: true, soldOut: false, sizes: [{ id: 'h', label: 'نص', price: 320 }] },
  { id: 'tawook', categoryId: 'grill', name: 'شيش طاووق', desc: 'متتبل', price: 180, featured: true, soldOut: true },
  { id: 'tahina', categoryId: 'mezze', name: 'طحينة بالصنوبر', desc: 'سمسم بلدي', price: 50, featured: false, soldOut: false },
];

test('normalizeText unifies Arabic alef and taa marbouta', () => {
  assert.equal(normalizeText('أكفتة بلدي'), normalizeText('اكفته بلدي'));
  assert.equal(normalizeText('سلطة'), normalizeText('سلطه'));
});

test('filterMenuItems searches forgivingly across Arabic variants', () => {
  const res = filterMenuItems(items, { query: 'كفته' });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'kofta');
});

test('groupMenuByCategory omits empty groups during search', () => {
  const groups = groupMenuByCategory(categories, items, 'طحينه');
  assert.equal(groups.length, 1);
  assert.equal(groups[0].category.id, 'mezze');
});

test('getFeaturedItems excludes sold-out items', () => {
  const feat = getFeaturedItems(items, 4);
  assert.deepEqual(feat.map((i) => i.id), ['kofta', 'kebab']);
});

test('canAddItem blocks sold-out items', () => {
  assert.equal(canAddItem(items[0]), true);
  assert.equal(canAddItem(items[2]), false);
});

test('getDisplayPrice returns lowest size price', () => {
  assert.equal(getDisplayPrice(items[0]), 120);
  assert.equal(getDisplayPrice(items[3]), 50);
});

test('getPriceMeta flags multi-size starting prices and option counts', () => {
  const multi = getPriceMeta(items[0]);
  assert.equal(multi.price, 120);
  assert.equal(multi.isStartingFrom, true);
  assert.equal(multi.baseSizeLabel, 'ربع');
  assert.equal(multi.sizeCount, 2);
  assert.equal(multi.addonCount, 1);
  assert.equal(multi.hasOptions, true);

  const singleSize = getPriceMeta(items[1]);
  assert.equal(singleSize.price, 320);
  assert.equal(singleSize.isStartingFrom, false);
  assert.equal(singleSize.baseSizeLabel, 'نص');
  assert.equal(singleSize.hasOptions, true);

  const simple = getPriceMeta(items[3]);
  assert.equal(simple.price, 50);
  assert.equal(simple.isStartingFrom, false);
  assert.equal(simple.baseSizeLabel, null);
  assert.equal(simple.hasOptions, false);
});

test('getComplementaryItems prioritizes other categories and excludes sold-out', () => {
  const res = getComplementaryItems(items, items[0], 2);
  assert.deepEqual(res.map((i) => i.id), ['tahina', 'kebab']);
});

test('getAlternativeItems prioritizes available items in same category for sold-out dish', () => {
  const res = getAlternativeItems(items, items[2], 3);
  assert.deepEqual(res.map((i) => i.id), ['kofta', 'kebab', 'tahina']);
});
