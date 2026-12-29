import test from 'node:test';
import assert from 'node:assert/strict';
import baseConfigJson from '../../config.json';
import type { AppConfig } from '../types';
import {
  SPECIALTY_GALLERY_ITEMS,
  clearPreviewLogoData,
  composeSpecialtyAppConfig,
  getDefaultPresetForSpecialty,
  loadPreviewLogoData,
  parseSpecialtyList,
  parseVenueMode,
  savePreviewLogoData,
} from './smhComboBuilder';
import { buildPreviewUrl, parseRouteState } from './smhSite';
import { orderPresetEntries } from '../config/smhStyleMeta';

const baseConfig = baseConfigJson as AppConfig;

test('parseSpecialtyList deduplicates, validates, and caps at 3', () => {
  assert.deepEqual(
    parseSpecialtyList('waqid,burger,invalid,waqid,pizza,crispy'),
    ['waqid', 'burger', 'pizza']
  );
  assert.deepEqual(parseSpecialtyList(''), []);
  assert.deepEqual(parseSpecialtyList(null), []);
});

test('parseVenueMode falls back safely to restaurant', () => {
  assert.equal(parseVenueMode('both'), 'both');
  assert.equal(parseVenueMode('cafe'), 'cafe');
  assert.equal(parseVenueMode('unknown'), 'restaurant');
});

test('composeSpecialtyAppConfig builds standalone specialty landing page without stale reviews or promos', () => {
  const pizzaPage = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['pizza'],
    venueMode: 'restaurant',
    brandName: 'فرن لوران',
    logoUrl: 'data:image/png;base64,iVBORw0KGgo=',
  });

  assert.equal(pizzaPage.business.name, 'فرن لوران');
  assert.equal(pizzaPage.business.latinName, '');
  assert.equal(pizzaPage.business.logo, 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(pizzaPage.announcement.code, undefined);
  assert.equal(pizzaPage.offers.promoCodes.length, 0);
  assert.equal(pizzaPage.offers.promoBanner, undefined);
  assert.equal(pizzaPage.menu.categories.length, 1);
  assert.equal(pizzaPage.menu.categories[0].id, 'cat-pizza');
  assert.ok(pizzaPage.menu.items.every((i) => i.categoryId === 'cat-pizza'));
  assert.equal(pizzaPage.hero.image, '/assets/pizza/hero.webp');
  assert.equal(pizzaPage.social_proof.reviews.length, 0);
  assert.ok(!pizzaPage.sections?.includes('reviews'));
  assert.deepEqual(pizzaPage.sections, [
    'hero',
    'trust',
    'featured',
    'offers',
    'menu',
    'delivery',
    'faq',
    'story',
  ]);
  assert.ok(pizzaPage.delivery.zones.some((z) => z.name === 'ميامي'));
  assert.ok(!pizzaPage.business.badgeNote?.includes('config.json'));
  assert.equal(pizzaPage.business.story.stats?.length ?? 0, 0);
  assert.ok(!pizzaPage.business.story.quote?.includes('الفحم'));
  assert.ok(!pizzaPage.trustBar?.some((t) => t.subtitle.includes('الفحم')));
  assert.ok(!pizzaPage.ctaBanner?.subheadline?.includes('المشاوي'));
  assert.ok(!pizzaPage.faq?.items?.some((f) => f.question.includes('طحينة')));
  assert.ok(pizzaPage.ui.searchPlaceholder?.includes('مارجريتا'));
  assert.ok(pizzaPage.menu.items.filter((i) => i.featured).length >= 3, 'pizza should show a swipeable featured carousel');
  assert.ok(pizzaPage.offers.combos.length >= 2, 'pizza should offer multiple combo cards');
  assert.ok(pizzaPage.menu.items.every((i) => (i.sizes?.length ?? 0) >= 2), 'pizza items should have sizes');
  assert.ok(pizzaPage.menu.items.every((i) => (i.addons?.length ?? 0) >= 3), 'pizza items should have addons');
  assert.ok(pizzaPage.menu.items.every((i) => !(i.addons || []).some((a) => a.label.includes('طحينة'))));

  const unnamedPizza = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['pizza'],
    venueMode: 'restaurant',
  });
  assert.equal(unnamedPizza.business.latinName, 'PIZZA');
  assert.equal(unnamedPizza.announcement.code, undefined);
});

test('composeSpecialtyAppConfig preserves authentic Waqid grill items, mezze, sides, tahina addons, and combos', () => {
  const waqidPage = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['waqid'],
    venueMode: 'restaurant',
  });

  assert.equal(waqidPage.menu.categories.length, 3);
  assert.ok(waqidPage.menu.items.filter((i) => i.featured).length >= 4);
  assert.ok(waqidPage.offers.combos.length >= 2);
  assert.ok(waqidPage.offers.combos.some((c) => c.name.includes('كومبو العيلة')));
  const kofta = waqidPage.menu.items.find((i) => i.id === 'kofta');
  assert.ok(kofta);
  assert.ok((kofta?.sizes?.length ?? 0) >= 3);
  assert.ok((kofta?.addons || []).some((a) => a.label.includes('طحينة')));
  assert.ok(kofta?.image?.startsWith('/'));
  assert.equal(waqidPage.announcement.code, undefined);
  assert.equal(waqidPage.offers.promoCodes.length, 0);
});

test('composeSpecialtyAppConfig merges multi-specialty combo plus automatic cafe corner without WAQID leaks', () => {
  const comboPage = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['waqid', 'burger', 'crepe'],
    venueMode: 'both',
    brandName: 'كبابجي ميامي',
  });

  assert.equal(comboPage.business.name, 'كبابجي ميامي');
  assert.equal(comboPage.business.latinName, '');
  assert.notEqual(comboPage.business.latinName, 'WAQID');
  assert.equal(comboPage.announcement.code, undefined);
  assert.equal(comboPage.offers.promoCodes.length, 0);
  assert.equal(comboPage.offers.promoBanner, undefined);
  assert.deepEqual(
    comboPage.menu.categories.map((c) => c.id),
    ['cat-waqid', 'cat-burger', 'cat-crepe', 'cat-cafe']
  );
  assert.ok(comboPage.menu.items.some((i) => i.categoryId === 'cat-waqid'));
  assert.ok(comboPage.menu.items.some((i) => i.categoryId === 'cat-burger'));
  assert.ok(comboPage.menu.items.some((i) => i.categoryId === 'cat-crepe'));
  assert.ok(comboPage.menu.items.some((i) => i.categoryId === 'cat-cafe'));
  assert.ok(comboPage.menu.items.filter((i) => i.featured).length >= 4);
  assert.ok(comboPage.menu.items.every((i) => (i.addons?.length ?? 0) >= 1));
  assert.ok(comboPage.offers.combos.length >= 2);
  assert.equal(comboPage.theme.preset, getDefaultPresetForSpecialty('waqid'));
});

test('preview logo storage is scoped strictly to the brand name', () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    const sampleLogo = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';
    savePreviewLogoData(sampleLogo, 'كبابجي ميامي');
    assert.equal(loadPreviewLogoData('كبابجي ميامي'), sampleLogo);
    assert.equal(loadPreviewLogoData('  كبابجي ميامي  '), sampleLogo);
    assert.equal(loadPreviewLogoData('فرن نابولي'), null);
    assert.equal(loadPreviewLogoData(null), null);
    assert.equal(loadPreviewLogoData(''), null);

    savePreviewLogoData(sampleLogo, '');
    assert.equal(loadPreviewLogoData(null), sampleLogo);
    assert.equal(loadPreviewLogoData('أي براند'), null);

    clearPreviewLogoData();
    assert.equal(loadPreviewLogoData(null), null);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('buildPreviewUrl and parseRouteState round-trip specialties and venue mode cleanly', () => {
  const url = buildPreviewUrl({
    sample: 'waqid',
    specialties: ['waqid', 'burger', 'crepe'],
    venue: 'both',
    brand: 'كبابجي ميامي',
    tier: 'smart',
    challenge: true,
  });

  const parsed = parseRouteState('/preview', url.split('?')[1]);
  assert.equal(parsed.view, 'preview');
  assert.deepEqual(parsed.specialties, ['waqid', 'burger', 'crepe']);
  assert.equal(parsed.venue, 'both');
  assert.equal(parsed.brand, 'كبابجي ميامي');
});

test('SPECIALTY_GALLERY_ITEMS covers all 8 Alexandria specialties with local hero imagery', () => {
  assert.equal(SPECIALTY_GALLERY_ITEMS.length, 8);
  for (const item of SPECIALTY_GALLERY_ITEMS) {
    assert.ok(item.itemCount >= 3, `${item.key} should have at least 3 demo items`);
    assert.ok(item.heroImage.startsWith('/assets/'), `${item.key} hero should be a local asset`);
  }
});

test('all 8 specialties use unique dark luxury-evening presets and unified Cairo fonts', () => {
  const allKeys = [
    'waqid',
    'burger',
    'crepe',
    'pizza',
    'crispy',
    'seafood',
    'cafe',
    'gelato',
  ] as const;

  const assignedPresets = allKeys.map((k) => getDefaultPresetForSpecialty(k));
  assert.equal(
    new Set(assignedPresets).size,
    allKeys.length,
    'Every specialty must map to its own distinct preset key'
  );

  for (const key of allKeys) {
    const presetKey = getDefaultPresetForSpecialty(key);
    const preset = baseConfig.theme.presets[presetKey];
    assert.ok(preset, `Preset "${presetKey}" for specialty "${key}" must exist in config.json`);
    assert.equal(
      preset.mode,
      'dark',
      `Default preset "${presetKey}" for "${key}" must be dark luxury evening`
    );
  }

  const entries = Object.entries(baseConfig.theme.presets);
  assert.equal(entries.length, 12, 'config.json should include 8 dark + 4 light presets');
  for (const [presetKey, preset] of entries) {
    assert.ok(
      preset.fonts.display.includes('Cairo') && preset.fonts.body.includes('Cairo'),
      `Preset "${presetKey}" must unify display & body fonts on Cairo`
    );
  }

  const forPizza = orderPresetEntries(entries, 'مطعم (بيتزا)');
  assert.equal(forPizza[0].key, 'velvet-roma');
  assert.equal(forPizza[0].recommended, true);
  assert.ok(forPizza[0].shortUse.length > 0);

  const forSeafood = orderPresetEntries(entries, 'مطعم أسماك');
  assert.equal(forSeafood[0].key, 'midnight-sea');

  const forCafe = orderPresetEntries(entries, 'كافيه ومخبوزات');
  assert.equal(forCafe[0].key, 'espresso-lounge');

  const forGelato = orderPresetEntries(entries, 'جيلاتي وحلويات');
  assert.equal(forGelato[0].key, 'gelato-soir');

  const forBurger = orderPresetEntries(entries, 'برجر');
  assert.equal(forBurger[0].key, 'dark-noir');

  const forCrispy = orderPresetEntries(entries, 'فراخ كرنشي');
  assert.equal(forCrispy[0].key, 'street-bold');

  const forCrepe = orderPresetEntries(entries, 'كريب وشاورما');
  assert.equal(forCrepe[0].key, 'warm-street');

  const forWaqid = orderPresetEntries(entries, 'مطعم مشويات');
  assert.equal(forWaqid[0].key, 'dark-grill');
  assert.ok(forWaqid[0].shortTitle.length > 0);
  assert.equal(forWaqid[0].mood, 'dark');
});

test('style mood filtering and smart next-style cycling cover all presets cleanly', async () => {
  const {
    filterOrderedPresetsByMood,
    getNextSmartPresetKey,
  } = await import('../config/smhStyleMeta');
  const entries = Object.entries(baseConfig.theme.presets);
  const ordered = orderPresetEntries(entries, 'فراخ كرنشي');

  assert.equal(ordered[0].key, 'street-bold');
  const recommended = filterOrderedPresetsByMood(ordered, 'recommended');
  assert.ok(recommended.length >= 3);
  assert.equal(recommended[0].key, 'street-bold');

  const darkOnly = filterOrderedPresetsByMood(ordered, 'dark');
  const lightOnly = filterOrderedPresetsByMood(ordered, 'light');
  assert.equal(darkOnly.length, 8);
  assert.equal(lightOnly.length, 4);

  const all = filterOrderedPresetsByMood(ordered, 'all');
  assert.equal(all.length, 12);

  const next = getNextSmartPresetKey(recommended[0].key, recommended);
  assert.notEqual(next, recommended[0].key);
  assert.equal(getNextSmartPresetKey(recommended[recommended.length - 1].key, recommended), recommended[0].key);

  for (const item of all) {
    assert.ok(item.shortTitle.length >= 3 && item.shortTitle.length <= 16, `shortTitle "${item.shortTitle}" should stay concise for mobile`);
  }
});

test('disjoint style tabs sum exactly to catalog size and Next visits every style once without repeating', async () => {
  const {
    getFirstStyleForFilter,
    getNextUnseenStyleStep,
    getStyleFilterCounts,
  } = await import('../config/smhStyleMeta');

  const entries = Object.entries(baseConfig.theme.presets);
  const ordered = orderPresetEntries(entries, 'مطعم مشويات');
  const counts = getStyleFilterCounts(ordered);

  assert.equal(counts.recommended + counts['dark-extra'] + counts['light-extra'], counts.all);
  assert.equal(counts.all, 12);
  assert.equal(counts.recommended, 4);
  assert.equal(counts['dark-extra'], 4);
  assert.equal(counts['light-extra'], 4);

  const visited: string[] = [ordered[0].key];
  let currentKey = ordered[0].key;
  let currentFilter: 'recommended' | 'dark-extra' | 'light-extra' | 'all' = 'recommended';

  // Walk through all remaining 11 unseen presets — ZERO duplicates allowed!
  for (let i = 1; i < ordered.length; i++) {
    const step: ReturnType<typeof getNextUnseenStyleStep> = getNextUnseenStyleStep(
      ordered,
      currentFilter,
      currentKey,
      visited
    );
    assert.equal(step.completedAll, false, `step ${i} should find a fresh unseen preset`);
    assert.ok(!visited.includes(step.key), `preset "${step.key}" must not repeat before all 12 are seen`);
    visited.push(step.key);
    currentKey = step.key;
    currentFilter = step.suggestedFilter as typeof currentFilter;
  }

  assert.equal(visited.length, 12);
  const done = getNextUnseenStyleStep(ordered, currentFilter, currentKey, visited);
  assert.equal(done.completedAll, true);

  // Switching to dark-extra picks an unseen dark style instead of restarting at dark-grill
  const firstExtraDark = getFirstStyleForFilter(ordered, 'dark-extra', ['dark-grill']);
  assert.ok(firstExtraDark && firstExtraDark !== 'dark-grill');

  // Dynamic brand-auto mood respects light logos when provided
  const samplePreset = entries[0][1];
  const withLightBrand = orderPresetEntries(
    [
      ['brand-auto', { ...samplePreset, label: 'من لوجوك', mode: 'light' }],
      ...entries,
    ],
    'مطعم مشويات',
    'light'
  );
  assert.equal(withLightBrand[0].key, 'brand-auto');
  assert.equal(withLightBrand[0].mood, 'light');
  const brandCounts = getStyleFilterCounts(withLightBrand);
  assert.equal(brandCounts.recommended + brandCounts['dark-extra'] + brandCounts['light-extra'], 13);
});

test('multi-specialty combos never pair savory food with coffee/gelato in the same bundle', () => {
  const mixedPage = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['waqid', 'cafe'],
    venueMode: 'both',
    brandName: 'اختبار المنيو',
  });
  assert.ok(mixedPage.offers.combos.length >= 2);
  for (const combo of mixedPage.offers.combos) {
    const joined = `${combo.name} ${combo.desc} ${(combo.itemsIncluded || []).join(' ')}`;
    const hasGrill = /كفتة|كباب|شيش|ريش/.test(joined);
    const hasCoffee = /لاتيه|فلات وايت|V60|سبانش/.test(joined);
    assert.ok(!(hasGrill && hasCoffee), `Combo "${combo.name}" should not pair grill with coffee`);
  }
});

test('getFoodMoodFitHint warns gently on mismatched color–appetite pairings only', async () => {
  const { getFoodMoodFitHint } = await import('../config/smhStyleMeta');

  const grillOnSea = getFoodMoodFitHint('مطعم مشويات', 'midnight-sea');
  assert.ok(grillOnSea && grillOnSea.includes('للأسماك'));

  const butcherOnLightSea = getFoodMoodFitHint('جزارة ومشويات', 'alex-sea');
  assert.ok(butcherOnLightSea && butcherOnLightSea.includes('الدرجات الدافئة'));

  const seafoodOnGrill = getFoodMoodFitHint('مطعم أسماك', 'dark-grill');
  assert.ok(seafoodOnGrill && seafoodOnGrill.includes('للمشويات'));

  assert.equal(getFoodMoodFitHint('مطعم مشويات', 'dark-grill'), null);
  assert.equal(getFoodMoodFitHint('مطعم أسماك', 'midnight-sea'), null);
  assert.equal(getFoodMoodFitHint('كافيه ومخبوزات', 'midnight-sea'), null);
});

test('getLogoSurfaceFitHint returns calm guidance only on mismatched opaque logo surfaces', async () => {
  const { getLogoSurfaceFitHint } = await import('../config/smhStyleMeta');

  const darkOnLight = getLogoSurfaceFitHint('dark', 'light', true);
  assert.ok(darkOnLight && darkOnLight.includes('خلفيته داكنة'));

  const lightOnDark = getLogoSurfaceFitHint('light', 'dark', true);
  assert.ok(lightOnDark && lightOnDark.includes('خلفيته فاتحة'));

  assert.equal(getLogoSurfaceFitHint('dark', 'dark', true), null);
  assert.equal(getLogoSurfaceFitHint('light', 'light', true), null);
  assert.equal(getLogoSurfaceFitHint('transparent', 'light', true), null);
  assert.equal(getLogoSurfaceFitHint('dark', 'light', false), null);
});

test('unnamed multi-specialty preview uses concise 1-line brand name, empty latinName, and appetizing headline', () => {
  const multi = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['waqid', 'burger', 'pizza'],
    venueMode: 'both',
  });
  assert.equal(multi.business.name, 'اسم مكانك');
  assert.equal(multi.business.latinName, '');
  assert.ok(multi.hero.headline.includes('سخنة') || multi.hero.headline.includes('طازة'));
  assert.ok(!multi.business.name.includes('نموذج'));
});
