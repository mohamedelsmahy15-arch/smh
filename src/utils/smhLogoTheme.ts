import type { ThemePreset } from '../types';

export type LogoSurfaceTone = 'dark' | 'light' | 'transparent';

export interface LogoPalette {
  /** Primary vibrant brand accent extracted from the logo (hex). */
  accent: string;
  /** Optional secondary color or harmonious metallic complement (hex). */
  secondary: string;
  /** Detected background surface of the uploaded logo image. */
  logoSurface: LogoSurfaceTone;
  /** Hue (0–360) of the dominant accent. */
  hue: number;
  /** Plain Arabic name describing the extracted dominant color mood. */
  colorNameAr: string;
  /** Plain English name describing the extracted dominant color mood. */
  colorNameEn: string;
  /** True when logo had strong chromatic color; false for pure black/white logos. */
  hasChromaticColor: boolean;
}

export const BRAND_AUTO_PRESET_KEY = 'brand-auto';
export const PREVIEW_LOGO_PALETTE_STORAGE_KEY = 'smh_preview_logo_palette_v1';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function toHex(n: number): string {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): Rgb | null {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return null;
  return { r, g, b };
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) * 60;
  } else {
    h = ((rn - gn) / d + 4) * 60;
  }
  return { h, s, l };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 1);
  const ln = clamp(l, 0, 1);

  if (sn === 0) {
    const gray = ln * 255;
    return { r: gray, g: gray, b: gray };
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hk = hn / 360;

  const hue2rgb = (tRaw: number): number => {
    let t = tRaw;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return {
    r: hue2rgb(hk + 1 / 3) * 255,
    g: hue2rgb(hk) * 255,
    b: hue2rgb(hk - 1 / 3) * 255,
  };
}

export function hslToHex(hsl: Hsl): string {
  return rgbToHex(hslToRgb(hsl));
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickReadableInk(bgHex: string): string {
  const darkInk = '#0d0908';
  const lightInk = '#fffaf7';
  const cDark = contrastRatio(bgHex, darkInk);
  const cLight = contrastRatio(bgHex, lightInk);
  return cLight >= cDark ? lightInk : darkInk;
}

/**
 * Adjusts ONLY lightness of a brand accent (keeping hue & richness) until it achieves
 * at least `minContrast` against `surfaceHex` — prevents bright yellow/gold/cyan logos
 * from becoming unreadable text on white or cream light-mode cards.
 */
export function pickReadableAccentForSurface(
  accentHex: string,
  surfaceHex: string,
  minContrast = 4.5
): string {
  const rgb = hexToRgb(accentHex);
  const surfRgb = hexToRgb(surfaceHex);
  if (!rgb || !surfRgb) return accentHex;
  if (contrastRatio(accentHex, surfaceHex) >= minContrast) return accentHex;

  const hsl = rgbToHsl(rgb);
  const isLightSurface = relativeLuminance(surfRgb) > 0.45;
  const step = isLightSurface ? -0.04 : 0.04;
  let candidateL = hsl.l;
  let bestHex = accentHex;
  let bestRatio = contrastRatio(accentHex, surfaceHex);

  for (let i = 0; i < 20; i++) {
    candidateL = clamp(candidateL + step, 0.14, 0.92);
    const candidateHex = hslToHex({
      h: hsl.h,
      s: clamp(hsl.s, isLightSurface ? 0.45 : 0.38, 0.95),
      l: candidateL,
    });
    const ratio = contrastRatio(candidateHex, surfaceHex);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestHex = candidateHex;
    }
    if (ratio >= minContrast) {
      return candidateHex;
    }
  }
  return bestHex;
}

export function getHueDistance(a: number, b: number): number {
  const diff = Math.abs((((a % 360) + 360) % 360) - (((b % 360) + 360) % 360));
  return Math.min(diff, 360 - diff);
}

export function describeColorMood(hue: number, hasChromatic: boolean): { ar: string; en: string } {
  if (!hasChromatic) return { ar: 'أسود وذهبي فاخر', en: 'Obsidian & Gold' };
  if (hue < 16 || hue >= 342) return { ar: 'أحمر قرمزي', en: 'Crimson Red' };
  if (hue < 38) return { ar: 'ناري وبرتقالي', en: 'Ember Orange' };
  if (hue < 58) return { ar: 'ذهبي وعنبري', en: 'Amber Gold' };
  if (hue < 95) return { ar: 'زيتوني وعصري', en: 'Olive Gold' };
  if (hue < 165) return { ar: 'أخضر زمردي', en: 'Emerald Green' };
  if (hue < 205) return { ar: 'فيروزي بحري', en: 'Sea Turquoise' };
  if (hue < 252) return { ar: 'أزرق ملكي', en: 'Royal Blue' };
  if (hue < 292) return { ar: 'بنفسجي ليلي', en: 'Night Violet' };
  return { ar: 'نبيتي ووردي', en: 'Berry Wine' };
}

function deriveHarmoniousSecondary(hue: number): string {
  if (hue < 55 || hue >= 320) {
    return '#e2c99d'; // Warm champagne complements reds, oranges, and wines
  }
  if (hue >= 165 && hue < 260) {
    return '#d8be82'; // Sand gold complements marine blues and teals
  }
  return '#dcc8a8'; // Soft ivory bronze complements greens and neutrals
}

/**
 * Pure pixel analyzer (no DOM dependencies — testable directly in node:test).
 * Detects the logo's native surface tone (dark / light / transparent) and dominant chromatic brand accent.
 */
export function extractLogoPaletteFromPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number
): LogoPalette {
  const buckets = new Array(24).fill(0).map(() => ({
    weight: 0,
    sumR: 0,
    sumG: 0,
    sumB: 0,
    sumSin: 0,
    sumCos: 0,
  }));

  let borderTotal = 0;
  let borderTransparent = 0;
  let borderLumSum = 0;
  let borderOpaque = 0;

  const borderBandX = Math.max(1, Math.floor(width * 0.1));
  const borderBandY = Math.max(1, Math.floor(height * 0.1));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      const isBorder =
        x < borderBandX || x >= width - borderBandX || y < borderBandY || y >= height - borderBandY;

      if (isBorder) {
        borderTotal++;
        if (a < 120) {
          borderTransparent++;
        } else {
          borderOpaque++;
          borderLumSum += relativeLuminance({ r, g, b });
        }
      }

      if (a < 160) continue;

      const hsl = rgbToHsl({ r, g, b });
      // Ignore near-black, near-white, and desaturated grays when seeking the brand's signature accent
      if (hsl.l < 0.14 || hsl.l > 0.88 || hsl.s < 0.24) continue;

      const bucketIdx = Math.floor((((hsl.h % 360) + 360) % 360) / 15) % 24;
      // Weight vivid, mid-luminance pixels strongest so true brand red/gold/teal beats anti-aliased noise
      const lumPeak = 1 - Math.abs(hsl.l - 0.5) * 1.4;
      const weight = hsl.s * hsl.s * Math.max(0.25, lumPeak) * (a / 255);
      const rad = (hsl.h * Math.PI) / 180;

      const bucket = buckets[bucketIdx];
      bucket.weight += weight;
      bucket.sumR += r * weight;
      bucket.sumG += g * weight;
      bucket.sumB += b * weight;
      bucket.sumSin += Math.sin(rad) * weight;
      bucket.sumCos += Math.cos(rad) * weight;
    }
  }

  let logoSurface: LogoSurfaceTone = 'dark';
  if (borderTotal > 0 && borderTransparent / borderTotal >= 0.5) {
    logoSurface = 'transparent';
  } else if (borderOpaque > 0) {
    const avgLum = borderLumSum / borderOpaque;
    logoSurface = avgLum > 0.56 ? 'light' : 'dark';
  }

  const totalWeight = buckets.reduce((acc, b) => acc + b.weight, 0);
  const ranked = buckets
    .map((b, index) => ({ ...b, index }))
    .filter((b) => b.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  const primary = ranked[0];
  const minChromaticWeight = Math.max(2, width * height * 0.0025);

  if (!primary || totalWeight < minChromaticWeight) {
    const mood = describeColorMood(40, false);
    return {
      accent: '#dba434',
      secondary: '#e6d3ad',
      logoSurface,
      hue: 40,
      colorNameAr: mood.ar,
      colorNameEn: mood.en,
      hasChromaticColor: false,
    };
  }

  // Merge immediate neighboring hue bins (±15°) so split reds (e.g. 355° & 5°) combine cleanly
  const primaryHue =
    ((Math.atan2(primary.sumSin, primary.sumCos) * 180) / Math.PI + 360) % 360;

  let mergedW = 0;
  let mergedR = 0;
  let mergedG = 0;
  let mergedB = 0;
  for (const b of ranked) {
    const bh = ((Math.atan2(b.sumSin, b.sumCos) * 180) / Math.PI + 360) % 360;
    if (getHueDistance(primaryHue, bh) <= 22) {
      mergedW += b.weight;
      mergedR += b.sumR;
      mergedG += b.sumG;
      mergedB += b.sumB;
    }
  }

  const avgPrimaryRgb: Rgb = {
    r: mergedR / mergedW,
    g: mergedG / mergedW,
    b: mergedB / mergedW,
  };
  const avgPrimaryHsl = rgbToHsl(avgPrimaryRgb);

  // Refine saturation/lightness gently so buttons always look luxurious on dark evening surfaces
  const refinedPrimaryHsl: Hsl = {
    h: avgPrimaryHsl.h,
    s: clamp(avgPrimaryHsl.s, 0.45, 0.9),
    l: clamp(avgPrimaryHsl.l, 0.42, 0.6),
  };
  const accentHex = hslToHex(refinedPrimaryHsl);

  // Check for a genuine secondary chromatic color (distinct hue >= 40° away, >= 22% of primary mass)
  const secondaryCandidate = ranked.find((b) => {
    const bh = ((Math.atan2(b.sumSin, b.sumCos) * 180) / Math.PI + 360) % 360;
    return getHueDistance(refinedPrimaryHsl.h, bh) >= 40 && b.weight >= mergedW * 0.22;
  });

  const secondaryHex = secondaryCandidate
    ? hslToHex({
        ...rgbToHsl({
          r: secondaryCandidate.sumR / secondaryCandidate.weight,
          g: secondaryCandidate.sumG / secondaryCandidate.weight,
          b: secondaryCandidate.sumB / secondaryCandidate.weight,
        }),
        l: 0.68,
        s: 0.45,
      })
    : deriveHarmoniousSecondary(refinedPrimaryHsl.h);

  const mood = describeColorMood(refinedPrimaryHsl.h, true);

  return {
    accent: accentHex,
    secondary: secondaryHex,
    logoSurface,
    hue: Math.round(refinedPrimaryHsl.h),
    colorNameAr: mood.ar,
    colorNameEn: mood.en,
    hasChromaticColor: true,
  };
}

/**
 * Generates a cohesive luxury-evening ThemePreset anchored to the customer's extracted logo palette.
 * Keeps editorial layout & Cairo typography consistent so switching styles never scrambles the page.
 */
export function buildLogoThemePreset(palette: LogoPalette): ThemePreset {
  const accentRgb = hexToRgb(palette.accent) || { r: 219, g: 164, b: 52 };
  const accentHsl = rgbToHsl(accentRgb);

  const bgRgb = hslToRgb({ h: accentHsl.h, s: palette.hasChromaticColor ? 0.22 : 0.08, l: 0.036 });
  const bgHex = rgbToHex(bgRgb);
  const surfaceHex = hslToHex({ h: accentHsl.h, s: palette.hasChromaticColor ? 0.2 : 0.08, l: 0.072 });
  const elevatedHex = hslToHex({ h: accentHsl.h, s: palette.hasChromaticColor ? 0.2 : 0.08, l: 0.115 });
  const accentHover = hslToHex({
    h: accentHsl.h,
    s: clamp(accentHsl.s, 0.45, 0.92),
    l: clamp(accentHsl.l + 0.07, 0.48, 0.68),
  });
  const accentInk = pickReadableInk(palette.accent);

  const heroVeil = `rgba(${Math.round(bgRgb.r)}, ${Math.round(bgRgb.g)}, ${Math.round(bgRgb.b)}, 0.9)`;

  return {
    label: `هوية اللوجو · ${palette.colorNameAr}`,
    layout: 'editorial',
    mode: 'dark',
    colors: {
      bg: bgHex,
      surface: surfaceHex,
      surfaceElevated: elevatedHex,
      line: 'rgba(246, 240, 234, 0.15)',
      ink: '#f6f1ec',
      inkMuted: '#bfb2a8',
      accent: palette.accent,
      accentHover,
      accentInk,
      secondary: palette.secondary,
      danger: '#f26b6b',
      success: '#4ab772',
      whatsapp: '#1fa855',
      whatsappInk: '#04180c',
      heroVeil,
    },
    fonts: {
      display: "'Cairo', system-ui, sans-serif",
      body: "'Cairo', system-ui, sans-serif",
      googleFontsUrl:
        'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap',
    },
    radius: {
      card: '12px',
      button: '10px',
      input: '10px',
      tab: '9999px',
    },
  };
}

/** Returns clean frame background styling matching the uploaded logo's native backdrop. */
export function getLogoContainerStyle(surface?: LogoSurfaceTone): {
  backgroundColor: string;
  borderColor: string;
  paddingClass: string;
} {
  if (surface === 'light') {
    return {
      backgroundColor: '#ffffff',
      borderColor: 'rgba(15, 23, 42, 0.1)',
      paddingClass: 'p-1',
    };
  }
  if (surface === 'dark') {
    return {
      backgroundColor: '#050505',
      borderColor: 'rgba(255, 255, 255, 0.08)',
      paddingClass: 'p-0.5',
    };
  }
  return {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    paddingClass: 'p-0',
  };
}

export type LogoForegroundTone = 'light' | 'dark' | 'vivid';

export interface SeamlessLogoResult {
  url: string;
  knockedOut: boolean;
  foregroundTone: LogoForegroundTone;
}

/**
 * Classifies the visible opaque artwork of a logo so UI shells know whether
 * it would vanish against a light or dark backdrop.
 */
export function detectLogoForegroundTone(
  data: Uint8ClampedArray,
  width: number,
  height: number
): LogoForegroundTone {
  let opaqueCount = 0;
  let lightInk = 0;
  let darkNeutral = 0;
  let vividOrMid = 0;

  const total = width * height;
  for (let p = 0; p < total; p++) {
    const idx = p * 4;
    const a = data[idx + 3];
    if (a < 140) continue;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = relativeLuminance({ r, g, b });
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    const hsl = rgbToHsl({ r, g, b });
    opaqueCount++;

    if (lum >= 0.72) {
      lightInk++;
    } else if (lum <= 0.19 && (spread < 36 || hsl.s < 0.28)) {
      darkNeutral++;
    } else {
      vividOrMid++;
    }
  }

  if (opaqueCount === 0) return 'vivid';
  if (lightInk / opaqueCount >= 0.30) {
    return 'light';
  }
  if (darkNeutral / opaqueCount >= 0.62 && vividOrMid / opaqueCount < 0.28) {
    return 'dark';
  }
  return 'vivid';
}

function rgbDistSq(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

/**
 * Pure edge-only flood-fill background remover (no DOM dependencies — testable in node:test).
 * Clears ONLY outer border-connected uniform solid backgrounds (black, white, charcoal, dark navy, etc.)
 * while preserving 100% of enclosed interior details (such as a black silhouette inside a white emblem).
 */
export function removeSolidEdgeBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  targetSurface: 'dark' | 'light'
): { changed: boolean; data: Uint8ClampedArray } {
  const out = new Uint8ClampedArray(data);
  const total = width * height;
  if (total === 0) return { changed: false, data: out };

  // Collect outer-border RGB samples to support slightly tinted or JPEG-compressed solid backgrounds
  const borderR: number[] = [];
  const borderG: number[] = [];
  const borderB: number[] = [];
  const pushBorder = (idx: number) => {
    if (out[idx + 3] < 180) return;
    borderR.push(out[idx]);
    borderG.push(out[idx + 1]);
    borderB.push(out[idx + 2]);
  };
  for (let x = 0; x < width; x++) {
    pushBorder(x * 4);
    if (height > 1) pushBorder(((height - 1) * width + x) * 4);
  }
  for (let y = 1; y < height - 1; y++) {
    pushBorder(y * width * 4);
    if (width > 1) pushBorder((y * width + (width - 1)) * 4);
  }
  if (borderR.length === 0) return { changed: false, data: out };

  const medianOf = (arr: number[]): number => {
    const sorted = [...arr].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };
  const medR = medianOf(borderR);
  const medG = medianOf(borderG);
  const medB = medianOf(borderB);
  const medLum = relativeLuminance({ r: medR, g: medG, b: medB });
  const surfaceOk = targetSurface === 'dark' ? medLum <= 0.16 : medLum >= 0.76;
  if (!surfaceOk) return { changed: false, data: out };

  const matchStrict = (idx: number): boolean => {
    const r = out[idx];
    const g = out[idx + 1];
    const b = out[idx + 2];
    const a = out[idx + 3];
    if (a < 180) return false;
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (spread <= 34) {
      const lum = relativeLuminance({ r, g, b });
      if (targetSurface === 'dark' ? lum <= 0.055 : lum >= 0.84) return true;
    }
    return rgbDistSq(r, g, b, medR, medG, medB) <= 36 * 36;
  };

  const softFeather = (idx: number): number | null => {
    const r = out[idx];
    const g = out[idx + 1];
    const b = out[idx + 2];
    const a = out[idx + 3];
    if (a < 180) return null;
    const dist = Math.sqrt(rgbDistSq(r, g, b, medR, medG, medB));
    if (dist <= 36) return 0;
    if (dist <= 58) return Math.round(((dist - 36) / (58 - 36)) * 255);
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (spread > 48) return null;
    const lum = relativeLuminance({ r, g, b });
    if (targetSurface === 'dark') {
      if (lum <= 0.055) return 0;
      if (lum <= 0.14) return Math.round(((lum - 0.055) / (0.14 - 0.055)) * 255);
      return null;
    }
    if (lum >= 0.84) return 0;
    if (lum >= 0.72) return Math.round(((0.84 - lum) / (0.84 - 0.72)) * 255);
    return null;
  };

  // Verify the outer border is genuinely mostly the solid background color
  let borderCount = 0;
  let borderMatches = 0;
  for (let x = 0; x < width; x++) {
    borderCount += 2;
    if (matchStrict(x * 4)) borderMatches++;
    if (matchStrict(((height - 1) * width + x) * 4)) borderMatches++;
  }
  for (let y = 1; y < height - 1; y++) {
    borderCount += 2;
    if (matchStrict(y * width * 4)) borderMatches++;
    if (matchStrict((y * width + (width - 1)) * 4)) borderMatches++;
  }
  if (borderCount === 0 || borderMatches / borderCount < 0.72) {
    return { changed: false, data: out };
  }

  // BFS flood-fill starting strictly from outer edge pixels
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let cleared = 0;

  const tryEnqueue = (x: number, y: number) => {
    const p = y * width + x;
    if (visited[p]) return;
    visited[p] = 1;
    const idx = p * 4;
    if (matchStrict(idx)) {
      queue[tail++] = p;
    } else {
      const featherA = softFeather(idx);
      if (featherA !== null && featherA < out[idx + 3]) {
        out[idx + 3] = featherA;
        cleared++;
      }
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    if (height > 1) tryEnqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    tryEnqueue(0, y);
    if (width > 1) tryEnqueue(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const idx = p * 4;
    out[idx + 3] = 0;
    cleared++;
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < width) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < height) tryEnqueue(x, y + 1);
  }

  return { changed: cleared > 0, data: out };
}

const seamlessLogoCache = new Map<string, SeamlessLogoResult>();

/** Browser-only cached edge background removal + tight trim + foreground tone detection. */
export async function processSeamlessLogoDataUrl(
  src: string,
  surface?: LogoSurfaceTone
): Promise<SeamlessLogoResult> {
  const fallback: SeamlessLogoResult = {
    url: src,
    knockedOut: surface === 'transparent',
    foregroundTone: 'vivid',
  };
  if (typeof window === 'undefined' || typeof document === 'undefined') return fallback;
  if (!src || !src.startsWith('data:image/')) return fallback;

  const keySurface = surface || 'transparent';
  const cacheKey = `${keySurface}:${src.slice(0, 64)}:${src.length}`;
  const cached = seamlessLogoCache.get(cacheKey);
  if (cached) return cached;

  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const natW = img.naturalWidth || 256;
        const natH = img.naturalHeight || 256;
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(natW, natH));
        const w = Math.max(1, Math.round(natW * scale));
        const h = Math.max(1, Math.round(natH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);

        if (keySurface === 'transparent') {
          const foregroundTone = detectLogoForegroundTone(imgData.data, w, h);
          const result: SeamlessLogoResult = { url: src, knockedOut: true, foregroundTone };
          seamlessLogoCache.set(cacheKey, result);
          resolve(result);
          return;
        }

        const res = removeSolidEdgeBackground(imgData.data, w, h, keySurface);
        if (!res.changed) {
          const result: SeamlessLogoResult = {
            url: src,
            knockedOut: false,
            foregroundTone: keySurface === 'dark' ? 'light' : 'dark',
          };
          seamlessLogoCache.set(cacheKey, result);
          resolve(result);
          return;
        }

        const foregroundTone = detectLogoForegroundTone(res.data, w, h);

        // Tight-crop transparent outer padding so the floating emblem reads large and balanced
        let minX = w, minY = h, maxX = -1, maxY = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (res.data[(y * w + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        ctx.putImageData(new ImageData(new Uint8ClampedArray(res.data), w, h), 0, 0);
        let finalUrl: string;
        if (maxX > minX && maxY > minY) {
          const pad = 4;
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
          const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
          const crop = document.createElement('canvas');
          crop.width = sw;
          crop.height = sh;
          const cctx = crop.getContext('2d');
          if (cctx) {
            cctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            finalUrl = crop.toDataURL('image/png');
          } else {
            finalUrl = canvas.toDataURL('image/png');
          }
        } else {
          finalUrl = canvas.toDataURL('image/png');
        }
        const result: SeamlessLogoResult = { url: finalUrl, knockedOut: true, foregroundTone };
        seamlessLogoCache.set(cacheKey, result);
        resolve(result);
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}

/** Browser-only cached edge background removal + tight trim for uploaded data-URL logos. */
export async function makeSeamlessLogoDataUrl(
  src: string,
  surface?: LogoSurfaceTone
): Promise<string> {
  const res = await processSeamlessLogoDataUrl(src, surface);
  return res.url;
}

const paletteCache = new Map<string, LogoPalette>();

/** Browser-only canvas analyzer for uploaded logo data URLs (runs 100% locally in user's browser). */
export async function analyzeLogoDataUrl(dataUrl: string): Promise<LogoPalette | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;

  const cached = paletteCache.get(dataUrl);
  if (cached) return cached;

  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const maxSide = 96;
        // Match the logo's real aspect ratio so transparent letterboxing never fools border detection
        const natW = img.naturalWidth || maxSide;
        const natH = img.naturalHeight || maxSide;
        const scale = Math.min(1, maxSide / Math.max(natW, natH));
        const drawW = Math.max(4, Math.round(natW * scale));
        const drawH = Math.max(4, Math.round(natH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = drawW;
        canvas.height = drawH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.clearRect(0, 0, drawW, drawH);
        ctx.drawImage(img, 0, 0, drawW, drawH);

        const imgData = ctx.getImageData(0, 0, drawW, drawH);
        const palette = extractLogoPaletteFromPixels(imgData.data, drawW, drawH);
        paletteCache.set(dataUrl, palette);
        resolve(palette);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function savePreviewLogoPalette(
  palette: LogoPalette | null,
  brandName?: string | null
): void {
  if (typeof window === 'undefined') return;
  try {
    if (palette) {
      window.sessionStorage.setItem(
        PREVIEW_LOGO_PALETTE_STORAGE_KEY,
        JSON.stringify({
          palette,
          brand: (brandName || '').trim(),
        })
      );
    } else {
      window.sessionStorage.removeItem(PREVIEW_LOGO_PALETTE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function loadPreviewLogoPalette(expectedBrand?: string | null): LogoPalette | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PREVIEW_LOGO_PALETTE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { palette?: LogoPalette; brand?: string };
    if (!parsed?.palette?.accent) return null;
    const wanted = (expectedBrand || '').trim();
    const storedBrand = (parsed.brand || '').trim();
    if (wanted !== storedBrand) return null;
    return parsed.palette;
  } catch {
    return null;
  }
}
