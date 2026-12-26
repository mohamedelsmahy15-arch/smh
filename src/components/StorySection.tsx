import { useEffect, useState } from 'react';
import type { AppConfig } from '../types';
import { useReveal } from '../hooks/useReveal';
import { AnimatedStatValue, OrnamentalDivider } from './LuxuryMotion';

interface StorySectionProps {
  config: AppConfig;
}

export function StorySection({ config }: StorySectionProps) {
  const { story } = config.business;
  const [imgFailed, setImgFailed] = useState(false);
  const { ref, visible } = useReveal<HTMLElement>(0.12);

  useEffect(() => {
    setImgFailed(false);
  }, [story.image]);

  const showPhoto = Boolean(story.image) && !imgFailed;

  return (
    <section
      ref={ref}
      id="story"
      className="scroll-mt-16 border-t py-12 sm:py-16"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-line)',
      }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <div
          className={`reveal ${visible ? 'is-visible' : ''} ${
            showPhoto ? 'flex flex-col justify-center lg:col-span-6' : 'lg:col-span-12 max-w-3xl'
          }`}
        >
          <p className="text-xs font-semibold" style={{ color: 'var(--t-secondary)' }}>
            {story.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold leading-snug sm:text-3xl" style={{ color: 'var(--t-ink)' }}>
            {story.title}
          </h2>
          <div className="mt-4 space-y-3 text-base leading-relaxed" style={{ color: 'var(--t-ink-muted)' }}>
            {story.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {story.stats?.length > 0 && (
            <div
              className="mt-8 grid grid-cols-3 gap-4 border-t pt-6"
              style={{ borderColor: 'var(--t-line)' }}
            >
              {story.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className={`reveal ${visible ? 'is-visible' : ''}`}
                  style={{ transitionDelay: `${180 + idx * 90}ms` }}
                >
                  <p className="font-display text-2xl font-bold tabular-nums sm:text-3xl" style={{ color: 'var(--t-accent)' }}>
                    <AnimatedStatValue value={stat.value} active={visible} />
                  </p>
                  <p className="mt-1 text-xs leading-snug sm:text-sm" style={{ color: 'var(--t-ink-muted)' }}>
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {showPhoto && (
          <div
            className={`group reveal relative min-h-[280px] overflow-hidden border lg:col-span-6 ${
              visible ? 'is-visible' : ''
            }`}
            style={{
              borderRadius: 'var(--t-radius-card)',
              borderColor: 'color-mix(in srgb, var(--t-secondary) 32%, var(--t-line))',
              transitionDelay: '160ms',
            }}
          >
            <img
              src={story.image}
              alt={story.imageAlt || story.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(11,10,9,0.84) 0%, rgba(11,10,9,0.12) 55%)',
              }}
            />
            {story.quote && (
              <p
                className={`font-display reveal absolute inset-x-6 bottom-5 text-2xl font-bold text-[#f5efe6] sm:text-3xl ${
                  visible ? 'is-visible' : ''
                }`}
                style={{ transitionDelay: '340ms' }}
              >
                {story.quote}
              </p>
            )}
          </div>
        )}
      </div>

      <OrnamentalDivider className="mt-12" />
    </section>
  );
}
