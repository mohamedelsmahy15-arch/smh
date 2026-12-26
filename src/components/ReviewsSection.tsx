import { Star } from 'lucide-react';
import type { AppConfig } from '../types';
import { useReveal } from '../hooks/useReveal';

interface ReviewsSectionProps {
  config: AppConfig;
}

export function ReviewsSection({ config }: ReviewsSectionProps) {
  const proof = config.social_proof;
  const { ref, visible } = useReveal<HTMLElement>(0.1);
  if (!proof?.reviews?.length) return null;

  return (
    <section
      ref={ref}
      id="reviews"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-surface)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className={`reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${visible ? 'is-visible' : ''}`}>
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
              {proof.sectionTitle}
            </h2>
            {proof.disclaimer && (
              <p className="mt-1 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
                {proof.disclaimer}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Star
              className="review-star h-4.5 w-4.5 fill-current"
              style={{ color: 'var(--t-secondary)', animationDelay: '100ms' }}
              aria-hidden="true"
            />
            <span className="font-bold tabular-nums" style={{ color: 'var(--t-ink)' }}>
              {proof.rating}
            </span>
            <span aria-hidden="true" style={{ color: 'var(--t-ink-muted)' }}>·</span>
            <span style={{ color: 'var(--t-ink-muted)' }}>{proof.reviewCount}</span>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {proof.reviews.map((rev, idx) => (
            <article
              key={rev.id}
              className={`luxury-card reveal flex flex-col justify-between border p-5 ${
                visible ? 'is-visible' : ''
              }`}
              style={{
                backgroundColor: 'var(--t-bg)',
                borderColor: 'var(--t-line)',
                borderRadius: 'var(--t-radius-card)',
                transitionDelay: `${120 + idx * 100}ms`,
              }}
            >
              <div>
                <div className="flex items-center gap-1" aria-label={`تقييم ${rev.rating} من 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`review-star h-4 w-4 ${i < rev.rating ? 'fill-current' : 'opacity-25'}`}
                      style={{
                        color: 'var(--t-secondary)',
                        animationDelay: `${220 + idx * 110 + i * 55}ms`,
                      }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--t-ink)' }}>
                  «{rev.text}»
                </p>
              </div>

              <div
                className="mt-5 border-t pt-3 text-xs"
                style={{ borderColor: 'var(--t-line)', color: 'var(--t-ink-muted)' }}
              >
                <span className="font-bold" style={{ color: 'var(--t-ink)' }}>{rev.name}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{rev.area}</span>
                {rev.order && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{rev.order}</span>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
