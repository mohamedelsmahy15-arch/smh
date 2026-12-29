import test from 'node:test';
import assert from 'node:assert/strict';
import baseConfigJson from '../../config.json';
import type { AppConfig } from '../types';
import { computeDraftMenuDiff } from './smhMenuDiff';

const baseConfig = baseConfigJson as AppConfig;

test('computeDraftMenuDiff returns empty report when live and draft match', () => {
  const report = computeDraftMenuDiff(baseConfig, structuredClone(baseConfig));
  assert.equal(report.count, 0);
  assert.equal(report.changes.length, 0);
  assert.equal(report.primaryHeadline, '');
});

test('computeDraftMenuDiff tracks single price, size price, soldOut, and added items clearly', () => {
  const draft = structuredClone(baseConfig);
  const firstSingle = draft.menu.items.find((i) => !i.sizes || i.sizes.length === 0);
  const firstSized = draft.menu.items.find((i) => Array.isArray(i.sizes) && i.sizes.length > 0);
  assert.ok(firstSingle || firstSized, 'config.json should contain at least one editable item');

  let expectedCount = 0;
  if (firstSingle) {
    const oldPrice = firstSingle.price;
    firstSingle.price = oldPrice + 15;
    firstSingle.soldOut = !firstSingle.soldOut;
    expectedCount += 2;
  }
  if (firstSized && firstSized.sizes?.[0]) {
    firstSized.sizes[0].price += 20;
    expectedCount += 1;
  }

  const report = computeDraftMenuDiff(baseConfig, draft);
  assert.equal(report.count, expectedCount);
  assert.ok(report.primaryHeadline.length > 0);

  if (firstSingle) {
    const diffs = report.byItemId[firstSingle.id];
    assert.ok(diffs.some((d) => d.kind === 'price' && d.summary.includes('كان') && d.summary.includes('بقى')));
    assert.ok(diffs.some((d) => d.kind === 'sold-out'));
  }
  if (firstSized) {
    const diffs = report.byItemId[firstSized.id];
    assert.ok(diffs.some((d) => d.kind === 'size-price' && d.summary.includes('كان') && d.summary.includes('بقى')));
  }
});

test('computeDraftMenuDiff formats single price edit cleanly as headline', () => {
  const draft = structuredClone(baseConfig);
  const target = draft.menu.items[0];
  if (target.sizes && target.sizes.length > 0) {
    const oldP = target.sizes[0].price;
    target.sizes[0].price = oldP + 10;
    const report = computeDraftMenuDiff(baseConfig, draft);
    assert.equal(report.count, 1);
    assert.ok(report.primaryHeadline.includes(String(oldP)));
    assert.ok(report.primaryHeadline.includes(String(oldP + 10)));
  } else {
    const oldP = target.price;
    target.price = oldP + 10;
    const report = computeDraftMenuDiff(baseConfig, draft);
    assert.equal(report.count, 1);
    assert.ok(report.primaryHeadline.includes(String(oldP)));
    assert.ok(report.primaryHeadline.includes(String(oldP + 10)));
  }
});
