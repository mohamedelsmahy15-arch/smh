import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { AppConfig } from '../types';
import { useReveal } from '../hooks/useReveal';

interface FaqSectionProps {
  config: AppConfig;
}

export function FaqSection({ config }: FaqSectionProps) {
  const { faq } = config;
  const [openId, setOpenId] = useState<string | null>(faq?.items?.[0]?.id || null);
  const { ref, visible } = useReveal<HTMLElement>(0.1);

  if (!faq?.items?.length) return null;

  return (
    <section
      ref={ref}
      id="faq"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className={`reveal mx-auto max-w-3xl px-4 sm:px-6 ${visible ? 'is-visible' : ''}`}>
        <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
          {faq.sectionTitle}
        </h2>

        <div className="mt-6 divide-y border-y" style={{ borderColor: 'var(--t-line)' }}>
          {faq.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="transition-colors"
                style={{
                  borderColor: 'var(--t-line)',
                  borderRight: isOpen ? '3px solid var(--t-accent)' : '3px solid transparent',
                  paddingRight: isOpen ? '14px' : '0px',
                  transition: 'padding-right 280ms var(--ease-spring), border-color 240ms ease',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-right text-base font-bold transition-colors hover:opacity-85"
                  style={{ color: isOpen ? 'var(--t-accent)' : 'var(--t-ink)' }}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{
                      color: isOpen ? 'var(--t-accent)' : 'var(--t-secondary)',
                      transitionTimingFunction: 'var(--ease-spring)',
                    }}
                    aria-hidden="true"
                  />
                </button>
                <div className="accordion-body" data-open={isOpen}>
                  <div className="accordion-inner">
                    <p
                      className="pb-5 text-sm leading-relaxed sm:text-base"
                      style={{ color: 'var(--t-ink-muted)' }}
                    >
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
