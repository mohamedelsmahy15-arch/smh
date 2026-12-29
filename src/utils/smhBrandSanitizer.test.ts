import test from 'node:test';
import assert from 'node:assert/strict';
import baseConfigJson from '../../config.json';
import type { AppConfig } from '../types';
import { sanitizeConfigForCustomBrand } from './smhBrandSanitizer';

const baseConfig = baseConfigJson as AppConfig;

test('sanitizeConfigForCustomBrand removes demo promo codes, founding year, latin name, stats, and updates SEO', () => {
  const result = sanitizeConfigForCustomBrand(baseConfig, '  جزارة العربي  ');

  assert.equal(result.business.name, 'جزارة العربي');
  assert.equal(result.business.latinName, '');
  assert.equal(result.business.establishedYear, '');
  assert.ok(!/1962|١٩٦٢|وقيد|waqid/i.test(result.business.tagline || ''));
  assert.equal(result.business.story.stats?.length ?? 0, 0);

  assert.equal(result.announcement.enabled, false);
  assert.equal(result.announcement.text, '');
  assert.equal(result.announcement.code, undefined);

  assert.equal(result.offers.promoCodes.length, 0);
  assert.equal(result.offers.promoBanner, undefined);

  assert.ok(result.seo.title?.startsWith('جزارة العربي'));
  assert.ok(!/وقيد|waqid|WAQID10/i.test(result.seo.title || ''));
  assert.ok(result.seo.description?.includes('جزارة العربي'));
});

test('sanitizeConfigForCustomBrand returns original config untouched when brandName is empty', () => {
  assert.equal(sanitizeConfigForCustomBrand(baseConfig, ''), baseConfig);
  assert.equal(sanitizeConfigForCustomBrand(baseConfig, '   '), baseConfig);
  assert.equal(sanitizeConfigForCustomBrand(baseConfig, null), baseConfig);
});
