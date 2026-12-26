import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import type { AppConfig } from '../types';
import { buildWhatsAppUrl } from '../../js/whatsapp.js';
import { trackEvent } from '../../js/tracking.js';

interface FloatingWhatsAppProps {
  config: AppConfig;
  hasCartItems: boolean;
  cartAddCount?: number;
}

export function FloatingWhatsApp({
  config,
  hasCartItems,
  cartAddCount = 0,
}: FloatingWhatsAppProps) {
  const { whatsapp, business } = config;
  const [bounceTick, setBounceTick] = useState(0);
  const prevAddCountRef = useRef(cartAddCount);

  useEffect(() => {
    if (cartAddCount > prevAddCountRef.current) {
      setBounceTick((n) => n + 1);
    }
    prevAddCountRef.current = cartAddCount;
  }, [cartAddCount]);

  if (!whatsapp?.floatingEnabled) return null;

  const href = buildWhatsAppUrl(business.whatsapp, whatsapp.floatingMessage || '');
  const bounceClass =
    bounceTick === 0
      ? ''
      : bounceTick % 2 === 1
        ? 'anim-wa-bounce-a'
        : 'anim-wa-bounce-b';

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={() => trackEvent('WhatsAppClick', { placement: 'floating_button' })}
      aria-label={whatsapp.floatingLabel || 'واتساب'}
      data-bounce-tick={bounceTick}
      className={`wa-float fixed left-4 z-20 flex h-12 w-12 items-center justify-center shadow-lg hover:scale-105 ${
        hasCartItems ? 'bottom-20' : 'bottom-[4.5rem] md:bottom-5'
      } ${bounceClass}`}
      style={{
        backgroundColor: 'var(--t-whatsapp)',
        color: 'var(--t-whatsapp-ink)',
        borderRadius: '9999px',
      }}
    >
      {bounceTick > 0 && (
        <span
          key={bounceTick}
          aria-hidden="true"
          className="anim-wa-ring pointer-events-none absolute inset-0 rounded-full border-2"
          style={{ borderColor: 'var(--t-whatsapp)' }}
        />
      )}
      <MessageCircle className="relative z-10 h-6 w-6" aria-hidden="true" />
    </a>
  );
}
