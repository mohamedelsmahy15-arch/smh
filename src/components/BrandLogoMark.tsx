import { useEffect, useState } from 'react';
import {
  makeSeamlessLogoDataUrl,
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
    box: 'h-9 max-w-[92px] sm:h-10 sm:max-w-[112px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-1.5 py-1',
  },
  hero: {
    box: 'h-[76px] max-w-[220px] sm:h-[96px] sm:max-w-[270px] lg:h-[112px] lg:max-w-[310px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-3.5 py-2.5 sm:px-4 sm:py-3',
  },
  footer: {
    box: 'h-14 max-w-[170px] sm:h-16 sm:max-w-[200px]',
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
 * - Solid outer backgrounds (black/white JPEG squares) are edge-flood-fill knocked out
 *   100% locally in the browser & tightly trimmed, so logos float like bespoke transparent SVGs
 *   while preserving 100% of enclosed interior artwork (e.g. a black silhouette inside a white emblem).
 * - Only falls back to a refined architectural plate if the logo contrasts sharply with the backdrop.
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

  useEffect(() => {
    let active = true;
    setResolvedSrc(src);
    if (!src || !src.startsWith('data:image/') || surface === 'transparent') {
      setKnockedOut(surface === 'transparent');
      return;
    }
    makeSeamlessLogoDataUrl(src, surface).then((nextUrl) => {
      if (!active) return;
      const didKnockOut = nextUrl !== src;
      setResolvedSrc(nextUrl);
      setKnockedOut(didKnockOut);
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
      ? 'rounded-2xl'
      : size === 'header'
        ? 'rounded-lg'
        : 'rounded-xl';

  const matchesBackdrop =
    (surface === 'dark' && backdropMode === 'dark') ||
    (surface === 'light' && backdropMode === 'light');

  // Floating transparent emblem — works cleanly on EVERY stacking context & photo hero
  if (knockedOut) {
    const needsBackplate = !matchesBackdrop && surface !== 'transparent';
    if (needsBackplate) {
      const isDarkPlate = surface === 'dark';
      return (
        <span
          data-testid={dataTestId}
          data-logo-seamless="true"
          className={`inline-flex shrink-0 items-center justify-center border ${radiusClass} ${cfg.box} ${cfg.padPlate} ${
            isDarkPlate
              ? 'bg-[#0b0d12]/92 border-white/12 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.45)]'
              : 'bg-white/95 border-black/10 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.2)]'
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

    return (
      <span
        data-testid={dataTestId}
        data-logo-seamless="true"
        className={`inline-flex shrink-0 items-center justify-center ${cfg.box} ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          className={`${cfg.img} ${
            size === 'hero'
              ? 'drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
              : 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
          }`}
          loading={size === 'footer' ? 'lazy' : 'eager'}
          decoding="async"
        />
      </span>
    );
  }

  // Fallback before knock-out completes (or non-data-URL images): clean surface plate
  if (matchesBackdrop) {
    return (
      <span
        data-testid={dataTestId}
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${radiusClass} ${cfg.box} ${className}`}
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

  const isLightPlate = surface === 'light';
  return (
    <span
      data-testid={dataTestId}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border ${radiusClass} ${cfg.box} ${cfg.padPlate} ${
        isLightPlate
          ? 'bg-white border-black/10 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.45)]'
          : 'bg-[#09090b] border-white/14 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.65)]'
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
