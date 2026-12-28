import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { AppConfig } from '../types';
import { isSectionAvailable, scrollToTarget } from '../utils/navigation';

interface AnnouncementBarProps {
  config: AppConfig;
  availableSections: Set<string>;
}

export function AnnouncementBar({ config, availableSections }: AnnouncementBarProps) {
  const { announcement, ui } = config;
  const [copied, setCopied] = useState(false);

  if (!announcement?.enabled || !announcement.text) return null;

  const showCta =
    Boolean(announcement.ctaText && announcement.ctaTarget) &&
    isSectionAvailable(announcement.ctaTarget, availableSections);

  const handleCopy = () => {
    if (!announcement.code) return;
    navigator.clipboard?.writeText(announcement.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="w-full border-b text-xs sm:text-[13px]"
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
        color: 'var(--t-ink)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center">
        <span style={{ color: 'var(--t-ink-muted)' }}>{announcement.text}</span>
        {announcement.code && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border px-3 py-1 font-semibold tracking-wide transition-opacity hover:opacity-85 whitespace-nowrap"
            style={{
              borderColor: 'var(--t-secondary)',
              color: 'var(--t-secondary)',
              borderRadius: 'var(--t-radius-tab)',
            }}
            aria-label={`${ui.copyCode} ${announcement.code}`}
          >
            <span className="tabular-nums">{announcement.code}</span>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
        {copied && (
          <span className="font-medium" style={{ color: 'var(--t-success)' }}>
            {ui.copiedCode}
          </span>
        )}
        {showCta && announcement.ctaTarget && (
          <a
            href={announcement.ctaTarget}
            onClick={(e) => {
              if (announcement.ctaTarget?.startsWith('#')) {
                e.preventDefault();
                scrollToTarget(announcement.ctaTarget);
              }
            }}
            className="hidden min-h-[40px] items-center px-1.5 font-semibold underline underline-offset-4 transition-opacity hover:opacity-80 whitespace-nowrap sm:inline-flex"
            style={{ color: 'var(--t-accent)' }}
          >
            {announcement.ctaText}
          </a>
        )}
      </div>
    </div>
  );
}
