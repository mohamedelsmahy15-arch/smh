import { useEffect, useState } from 'react';
import {
  processSeamlessLogoDataUrl,
  type LogoForegroundTone,
  type LogoSurfaceTone,
} from '../utils/smhLogoTheme';

export type BrandLogoSize = 'header' | 'hero' | 'footer' | 'hub';

interface BrandLogoMarkProps {
  src: string;
  alt: string;
  surface?: LogoSurfaceTone;
  backdropMode?: 'dark' | 'light';
  size?: BrandLogoSize;
  variant?: 'default' | 'street';
  dataTestId?: string;
  className?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, { box: string; img: string; padPlate: string }> = {
  header: {
    box: 'h-8 max-w-[92px] sm:h-9 sm:max-w-[116px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-1.5 py-0.5',
  },
  hero: {
    box: 'h-[46px] max-w-[144px] sm:h-[58px] sm:max-w-[184px] lg:h-[64px] lg:max-w-[204px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-2.5 py-1.5 sm:px-3 sm:py-2',
  },
  footer: {
    box: 'h-14 max-w-[176px] sm:h-16 sm:max-w-[210px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-3 py-2',
  },
  hub: {
    box: 'h-16 max-w-[190px] sm:h-20 sm:max-w-[220px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-3 py-2',
  },
};

/**
 * Art-directed Brand Logo Lockup:
 * - Solid outer backgrounds (black, white, charcoal, dark tinted JPEG squares) are edge-flood-fill
 *   knocked out 100% locally in the browser & tightly trimmed, so logos float like bespoke SVGs
 *   while preserving 100% of enclosed interior artwork.
 * - Foreground artwork tone is analyzed so vivid or dark logos float cleanly on light themes
 *   with ZERO harsh black box. Only when white ink sits on a light page (or black ink on a dark page)
 *   do we apply a soft, theme-harmonized contrast seal.
 */
export function BrandLogoMark({
  src,
  alt,
  surface = 'dark',
  backdropMode = 'dark',
  size = 'header',
  variant = 'default',
  dataTestId,
  className = '',
}: BrandLogoMarkProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);
  const [knockedOut, setKnockedOut] = useState<boolean>(surface === 'transparent');
  const [foregroundTone, setForegroundTone] = useState<LogoForegroundTone>('vivid');

  useEffect(() => {
    let active = true;
    setResolvedSrc(src);
    if (!src || !src.startsWith('data:image/')) {
      setKnockedOut(surface === 'transparent');
      setForegroundTone('vivid');
      return;
    }
    processSeamlessLogoDataUrl(src, surface).then((res) => {
      if (!active) return;
      setResolvedSrc(res.url);
      setKnockedOut(res.knockedOut);
      setForegroundTone(res.foregroundTone);
    });
    return () => {
      active = false;
    };
  }, [src, surface]);

  const cfg = SIZE_CLASSES[size];
  const isStreet = variant === 'street';
  const radiusClass = isStreet
    ? 'rounded-none'
    : size === 'hero'
      ? 'rounded-[1.25rem]'
      : size === 'header'
        ? 'rounded-xl'
        : 'rounded-2xl';

  // Floating transparent emblem — ONLY wrap in a soft theme-harmonized seal if ink would vanish
  if (knockedOut) {
    const needsSealForLightBg =
      backdropMode === 'light' &&
      (foregroundTone === 'light' ||
        (surface === 'dark' && foregroundTone !== 'dark'));
    const needsSealForDarkBg = backdropMode === 'dark' && foregroundTone === 'dark';

    if (needsSealForLightBg) {
      return (
        <span
          data-testid={dataTestId}
          data-logo-seamless="true"
          data-logo-framed="theme-seal"
          data-logo-fg={foregroundTone}
          className={`inline-flex shrink-0 items-center justify-center border border-black/10 ring-1 ring-inset ring-white/15 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.28)] ${radiusClass} ${cfg.box} ${cfg.padPlate} ${className}`}
          style={{
            backgroundColor: 'color-mix(in srgb, var(--t-ink) 88%, var(--t-accent) 12%)',
          }}
        >
          <img
            src={resolvedSrc}
            alt={alt}
            className={cfg.img}
            loading={size === 'footer' ? 'lazy' : 'eager'}
            decoding="async"
          />
        </span>
      );
    }

    if (needsSealForDarkBg) {
      return (
        <span
          data-testid={dataTestId}
          data-logo-seamless="true"
          data-logo-framed="ivory-seal"
          data-logo-fg={foregroundTone}
          className={`inline-flex shrink-0 items-center justify-center border border-black/10 bg-[#fbf8f2] ring-1 ring-inset ring-white/50 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.42)] ${radiusClass} ${cfg.box} ${cfg.padPlate} ${className}`}
        >
          <img
            src={resolvedSrc}
            alt={alt}
            className={cfg.img}
            loading={size === 'footer' ? 'lazy' : 'eager'}
            decoding="async"
          />
        </span>
      );
    }

    return (
      <span
        data-testid={dataTestId}
        data-logo-seamless="true"
        data-logo-fg={foregroundTone}
        className={`inline-flex shrink-0 items-center justify-center ${cfg.box} ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          className={`${cfg.img} ${
            backdropMode === 'light'
              ? size === 'hero'
                ? 'drop-shadow-[0_6px_16px_rgba(15,23,42,0.14)]'
                : 'drop-shadow-[0_1px_4px_rgba(15,23,42,0.12)]'
              : size === 'hero'
                ? 'drop-shadow-[0_12px_30px_rgba(0,0,0,0.68)]'
                : 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
          }`}
          loading={size === 'footer' ? 'lazy' : 'eager'}
          decoding="async"
        />
      </span>
    );
  }

  // Fallback for non-data-URL images or textured backgrounds that could not be flood-filled:
  // soft clean rounding with subtle hairline border matching the page (no double black box)
  const matchesBackdrop =
    (surface === 'dark' && backdropMode === 'dark') ||
    (surface === 'light' && backdropMode === 'light');

  return (
    <span
      data-testid={dataTestId}
      data-logo-seamless="false"
      data-logo-framed={matchesBackdrop ? 'none' : 'soft'}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${radiusClass} ${cfg.box} ${
        matchesBackdrop
          ? ''
          : backdropMode === 'light'
            ? 'border border-black/10 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.22)]'
            : 'border border-white/14 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]'
      } ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        className={cfg.img}
        loading={size === 'footer' ? 'lazy' : 'eager'}
        decoding="async"
      />
    </span>
  );
}
