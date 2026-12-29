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
    box: 'h-[82px] max-w-[235px] sm:h-[102px] sm:max-w-[290px] lg:h-[118px] lg:max-w-[330px]',
    img: 'h-full w-auto max-w-full object-contain',
    padPlate: 'px-4 py-3 sm:px-5 sm:py-3.5',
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
 * - When a dark logo sits on a light theme (or vice versa), it is housed in an embossed
 *   architectural crest plate with an inner hairline ring rather than a harsh raw rectangle.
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
      ? 'rounded-[1.35rem]'
      : size === 'header'
        ? 'rounded-xl'
        : 'rounded-2xl';

  const matchesBackdrop =
    (surface === 'dark' && backdropMode === 'dark') ||
    (surface === 'light' && backdropMode === 'light');

  const crestPlateClass = (isDarkPlate: boolean) =>
    isDarkPlate
      ? 'bg-gradient-to-br from-[#1c202a] via-[#12151c] to-[#0a0c11] border-[#d8be82]/40 ring-1 ring-inset ring-white/10 shadow-[0_16px_36px_-14px_rgba(12,15,24,0.52)]'
      : 'bg-gradient-to-br from-[#fffdf9] to-[#f4eee2] border-black/12 ring-1 ring-inset ring-black/6 shadow-[0_14px_32px_-14px_rgba(0,0,0,0.28)]';

  // Floating transparent emblem — works cleanly on EVERY stacking context & photo hero
  if (knockedOut) {
    const needsBackplate = !matchesBackdrop && surface !== 'transparent';
    if (needsBackplate) {
      const isDarkPlate = surface === 'dark';
      return (
        <span
          data-testid={dataTestId}
          data-logo-seamless="true"
          data-logo-framed="crest"
          className={`inline-flex shrink-0 items-center justify-center border ${radiusClass} ${cfg.box} ${cfg.padPlate} ${crestPlateClass(isDarkPlate)} ${className}`}
        >
          <img
            src={resolvedSrc}
            alt={alt}
            className={`${cfg.img} drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]`}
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
              ? 'drop-shadow-[0_12px_30px_rgba(0,0,0,0.68)]'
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
      data-logo-framed="crest"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border ${radiusClass} ${cfg.box} ${cfg.padPlate} ${crestPlateClass(!isLightPlate)} ${className}`}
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
