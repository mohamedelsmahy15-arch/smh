import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import type { AppConfig } from '../types';
import { buildWhatsAppUrl } from '../../js/whatsapp.js';
import { trackEvent } from '../../js/tracking.js';

interface FloatingWhatsAppProps {
  config: AppConfig;
  hasCartItems: boolean;
  cartAddCount?: number;
  scrolled?: boolean;
}

export function FloatingWhatsApp({
  config,
  hasCartItems,
  cartAddCount = 0,
  scrolled = true,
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
  const showOnMobile = scrolled || hasCartItems;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={() => trackEvent('WhatsAppClick', { placement: 'floating_button' })}
      aria-label={whatsapp.floatingLabel || 'واتساب'}
      data-bounce-tick={bounceTick}
      className={`wa-float fixed left-3 z-20 flex h-11 w-11 items-center justify-center shadow-lg transition-[opacity,transform] duration-300 hover:scale-105 md:left-4 md:h-12 md:w-12 ${
        hasCartItems ? 'bottom-20' : 'bottom-[4.25rem] md:bottom-5'
      } ${
        showOnMobile
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-2 opacity-0 pointer-events-none md:translate-y-0 md:opacity-100 md:pointer-events-auto'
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
