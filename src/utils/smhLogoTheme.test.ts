import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_AUTO_PRESET_KEY,
  buildLogoThemePreset,
  contrastRatio,
  extractLogoPaletteFromPixels,
  getHueDistance,
  pickReadableInk,
  rgbToHsl,
  hexToRgb,
} from './smhLogoTheme';
import { composeSpecialtyAppConfig } from './smhComboBuilder';
import baseConfigJson from '../../config.json';
import type { AppConfig } from '../types';

const baseConfig = baseConfigJson as AppConfig;

function makeSolidLogoBuffer(
  width: number,
  height: number,
  bg: [number, number, number, number],
  fg: [number, number, number, number],
  white?: [number, number, number, number]
): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const inCenter = x >= width * 0.25 && x <= width * 0.75 && y >= height * 0.3 && y <= height * 0.75;
      const inUpper = x >= width * 0.3 && x <= width * 0.7 && y >= height * 0.2 && y <= height * 0.35;
      const color = white && inUpper ? white : inCenter ? fg : bg;
      buf[idx] = color[0];
      buf[idx + 1] = color[1];
      buf[idx + 2] = color[2];
      buf[idx + 3] = color[3];
    }
  }
  return buf;
}

test('extractLogoPaletteFromPixels detects dark black logo with fiery crimson red accent (El-Araby style)', () => {
  const buf = makeSolidLogoBuffer(
    64,
    64,
    [0, 0, 0, 255],        // pure black background
    [238, 43, 22, 255],    // fiery crimson red Arabic wordmark
    [255, 255, 255, 255]   // crisp white cleaver mark
  );

  const palette = extractLogoPaletteFromPixels(buf, 64, 64);
  assert.equal(palette.logoSurface, 'dark');
  assert.equal(palette.hasChromaticColor, true);
  assert.ok(getHueDistance(palette.hue, 6) < 20, `expected crimson red hue near 6°, got ${palette.hue}°`);
  assert.equal(palette.colorNameAr, 'أحمر قرمزي');

  const preset = buildLogoThemePreset(palette);
  assert.equal(preset.mode, 'dark');
  assert.equal(preset.layout, 'editorial');
  assert.ok(preset.fonts.display.includes('Cairo'));
  assert.ok(contrastRatio(preset.colors.accent, preset.colors.accentInk) >= 3.2);
});

test('extractLogoPaletteFromPixels detects light white background logo with sea teal accent', () => {
  const buf = makeSolidLogoBuffer(
    64,
    64,
    [252, 252, 250, 255], // white background
    [15, 138, 165, 255]   // marine teal logo mark
  );
  const palette = extractLogoPaletteFromPixels(buf, 64, 64);
  assert.equal(palette.logoSurface, 'light');
  assert.equal(palette.hasChromaticColor, true);
  assert.ok(getHueDistance(palette.hue, 191) < 20, `expected teal hue near 191°, got ${palette.hue}°`);
  assert.equal(palette.colorNameAr, 'فيروزي بحري');
});

test('extractLogoPaletteFromPixels detects transparent PNG logo and pure monochrome fallback', () => {
  const buf = makeSolidLogoBuffer(
    64,
    64,
    [0, 0, 0, 0],          // transparent background
    [255, 255, 255, 255]   // white-only logo
  );
  const palette = extractLogoPaletteFromPixels(buf, 64, 64);
  assert.equal(palette.logoSurface, 'transparent');
  assert.equal(palette.hasChromaticColor, false);
  assert.equal(palette.accent, '#dba434');
});

test('composeSpecialtyAppConfig activates brand-auto preset automatically when logoPalette is provided', () => {
  const crimsonPalette = extractLogoPaletteFromPixels(
    makeSolidLogoBuffer(64, 64, [0, 0, 0, 255], [238, 43, 22, 255], [255, 255, 255, 255]),
    64,
    64
  );
  const cfg = composeSpecialtyAppConfig(baseConfig, {
    specialties: ['waqid'],
    venueMode: 'restaurant',
    brandName: 'جزارة العربي',
    logoUrl: 'data:image/jpeg;base64,abc',
    logoPalette: crimsonPalette,
  });

  assert.equal(cfg.theme.preset, BRAND_AUTO_PRESET_KEY);
  assert.ok(cfg.theme.presets[BRAND_AUTO_PRESET_KEY], 'brand-auto preset should be injected first');
  assert.equal(Object.keys(cfg.theme.presets)[0], BRAND_AUTO_PRESET_KEY);
  assert.equal(cfg.business.name, 'جزارة العربي');
  const accentHsl = rgbToHsl(hexToRgb(cfg.theme.presets[BRAND_AUTO_PRESET_KEY].colors.accent)!);
  assert.ok(getHueDistance(accentHsl.h, 6) < 20);
  assert.ok(pickReadableInk('#000000') === '#fffaf7');
});

test('removeSolidEdgeBackground clears outer black square while preserving interior dark details', async () => {
  const { removeSolidEdgeBackground } = await import('./smhLogoTheme');
  const w = 10;
  const h = 10;
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const inWhite = x >= 2 && x <= 7 && y >= 2 && y <= 7;
      const inCow = x >= 4 && x <= 5 && y >= 4 && y <= 5;
      if (inWhite && !inCow) {
        px[i] = 255; px[i + 1] = 255; px[i + 2] = 255; px[i + 3] = 255;
      } else {
        px[i] = 0; px[i + 1] = 0; px[i + 2] = 0; px[i + 3] = 255;
      }
    }
  }
  const res = removeSolidEdgeBackground(px, w, h, 'dark');
  assert.equal(res.changed, true);
  assert.equal(res.data[3], 0);
  assert.equal(res.data[(2 * w + 2) * 4 + 3], 255);
  assert.equal(res.data[(4 * w + 4) * 4 + 3], 255);
});

test('detectLogoForegroundTone distinguishes light, dark, and vivid logo artwork', async () => {
  const { detectLogoForegroundTone } = await import('./smhLogoTheme');
  const whiteOnTransparent = makeSolidLogoBuffer(16, 16, [0, 0, 0, 0], [250, 250, 250, 255]);
  assert.equal(detectLogoForegroundTone(whiteOnTransparent, 16, 16), 'light');

  const blackOnTransparent = makeSolidLogoBuffer(16, 16, [0, 0, 0, 0], [18, 18, 18, 255]);
  assert.equal(detectLogoForegroundTone(blackOnTransparent, 16, 16), 'dark');

  const crimsonOnTransparent = makeSolidLogoBuffer(16, 16, [0, 0, 0, 0], [220, 45, 30, 255]);
  assert.equal(detectLogoForegroundTone(crimsonOnTransparent, 16, 16), 'vivid');
});

test('removeSolidEdgeBackground clears tinted dark charcoal/navy JPEG background while keeping emblem', async () => {
  const { removeSolidEdgeBackground } = await import('./smhLogoTheme');
  const px = makeSolidLogoBuffer(
    16,
    16,
    [14, 24, 48, 255],   // dark navy square background (spread = 34+, lum < 0.05)
    [220, 175, 70, 255]  // gold emblem
  );
  const res = removeSolidEdgeBackground(px, 16, 16, 'dark');
  assert.equal(res.changed, true);
  assert.equal(res.data[3], 0);
  assert.equal(res.data[(8 * 16 + 8) * 4 + 3], 255);
});

test('pickReadableAccentForSurface guarantees WCAG AA >= 4.5:1 for bright logos on light surfaces and dark logos on dark surfaces', async () => {
  const { pickReadableAccentForSurface } = await import('./smhLogoTheme');

  // Bright yellow/gold logo on white and cream light-mode cards
  for (const bright of ['#dba434', '#facc15', '#38e8ff', '#a3e635']) {
    const onWhite = pickReadableAccentForSurface(bright, '#ffffff', 4.5);
    assert.ok(
      contrastRatio(onWhite, '#ffffff') >= 4.5,
      `${bright} adjusted to ${onWhite} should reach >= 4.5 on white, got ${contrastRatio(onWhite, '#ffffff').toFixed(2)}`
    );
    const onCream = pickReadableAccentForSurface(bright, '#fbf8f1', 4.5);
    assert.ok(
      contrastRatio(onCream, '#fbf8f1') >= 4.5,
      `${bright} adjusted to ${onCream} should reach >= 4.5 on cream, got ${contrastRatio(onCream, '#fbf8f1').toFixed(2)}`
    );
  }

  // Deep maroon / navy logo on dark mode card
  const onDark = pickReadableAccentForSurface('#3b1218', '#081c40', 4.5);
  assert.ok(contrastRatio(onDark, '#081c40') >= 4.5);

  // Already accessible color stays untouched
  assert.equal(pickReadableAccentForSurface('#b45309', '#ffffff', 4.5), '#b45309');
});
