import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function PWAInstallButton({ label }: { label: string }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-4 text-sm font-semibold transition-opacity hover:opacity-85"
        style={{
          borderColor: 'var(--t-secondary)',
          color: 'var(--t-secondary)',
          borderRadius: 'var(--t-radius-button)',
        }}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-4 text-sm font-semibold"
          style={{
            borderColor: 'var(--t-secondary)',
            color: 'var(--t-secondary)',
            borderRadius: 'var(--t-radius-button)',
          }}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div
              className="w-full max-w-sm border p-6 shadow-xl"
              style={{
                backgroundColor: 'var(--t-surface)',
                borderColor: 'var(--t-line)',
                borderRadius: 'var(--t-radius-card)',
                color: 'var(--t-ink)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">{label}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center"
                  aria-label="إغلاق"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                <li>1. دوس على زرار المشاركة (Share) في سفاري.</li>
                <li>2. اختار «Add to Home Screen» أو «إضافة إلى الشاشة الرئيسية».</li>
              </ol>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ message }: { message: string }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold shadow-lg"
      style={{
        backgroundColor: 'var(--t-surface-elevated)',
        borderColor: 'var(--t-secondary)',
        color: 'var(--t-ink)',
        borderRadius: 'var(--t-radius-button)',
      }}
      role="status"
    >
      <WifiOff className="h-4 w-4" style={{ color: 'var(--t-secondary)' }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
