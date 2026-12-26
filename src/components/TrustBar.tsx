import { Banknote, Clock, Flame, Truck } from 'lucide-react';
import type { AppConfig } from '../types';
import { useReveal } from '../hooks/useReveal';

interface TrustBarProps {
  config: AppConfig;
}

const iconMap = {
  clock: Clock,
  truck: Truck,
  flame: Flame,
  banknote: Banknote,
};

export function TrustBar({ config }: TrustBarProps) {
  const { ref, visible } = useReveal<HTMLElement>(0.12);
  if (!config.trustBar?.length) return null;

  return (
    <section
      ref={ref}
      aria-label="مميزات الطلب"
      className="border-b"
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div
        className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-x-reverse divide-y md:grid-cols-4 md:divide-y-0"
        style={{ borderColor: 'var(--t-line)' }}
      >
        {config.trustBar.map((item, idx) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] || Flame;
          return (
            <div
              key={item.id}
              className={`trust-tile reveal flex items-start gap-3 px-4 py-5 sm:px-6 ${
                visible ? 'is-visible' : ''
              }`}
              style={{
                borderColor: 'var(--t-line)',
                transitionDelay: `${idx * 75}ms`,
              }}
            >
              <Icon
                className="trust-icon mt-0.5 h-5 w-5 shrink-0"
                style={{ color: 'var(--t-accent)' }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug" style={{ color: 'var(--t-ink)' }}>
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
