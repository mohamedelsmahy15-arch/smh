import { useEffect, useRef } from 'react';

interface StarParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  tw: number;
  sky: boolean;
}

/**
 * Renders the signature SMH ambient starfield canvas (#fx), the subtle
 * atmospheric navy/gold nebula backdrop, the top gold scroll-progress bar,
 * and delegated mouse-only spotlight/hover tracking for .smh-card, .smh-btn-glow,
 * and .smh-fl-step plus scroll-reveal observers (.smh-rv, .smh-steps).
 */
export function SmhFxLayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* 1. Top scroll progress bar */
    const updateProgress = () => {
      const bar = progRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    /* 2. Delegated mouse-only hover & radial spotlight tracking */
    let hoveredCard: HTMLElement | null = null;
    let lastScroll = 0;
    let lastX = 0;
    let lastY = 0;

    const setHoverCard = (card: HTMLElement | null) => {
      if (hoveredCard === card) return;
      if (hoveredCard) hoveredCard.classList.remove('hv');
      hoveredCard = card;
      if (card) card.classList.add('hv');
    };

    const handleScrollClear = () => {
      lastScroll = performance.now();
      setHoverCard(null);
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return;
      const moved = Math.abs(ev.clientX - lastX) + Math.abs(ev.clientY - lastY) > 4;
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (!moved && performance.now() - lastScroll < 180) return;

      const target = ev.target instanceof Element ? ev.target : null;
      const card = target ? (target.closest('.smh-card') as HTMLElement | null) : null;
      setHoverCard(card);
      if (card) {
        const r = card.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          card.style.setProperty('--mx', `${(((ev.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(((ev.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        }
      }

      const glowEl = target
        ? (target.closest('.smh-btn-glow, .smh-fl-step') as HTMLElement | null)
        : null;
      if (glowEl) {
        const gr = glowEl.getBoundingClientRect();
        if (gr.width > 0 && gr.height > 0) {
          glowEl.style.setProperty('--mx', `${(((ev.clientX - gr.left) / gr.width) * 100).toFixed(1)}%`);
          glowEl.style.setProperty('--my', `${(((ev.clientY - gr.top) / gr.height) * 100).toFixed(1)}%`);
        }
      }
    };

    const handleMouseLeave = () => setHoverCard(null);

    window.addEventListener('scroll', handleScrollClear, { passive: true });
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    /* 3. Scroll reveal observer for .smh-rv and .smh-steps */
    const revealEls = Array.from(document.querySelectorAll('.smh-rv, .smh-steps'));
    let revealObserver: IntersectionObserver | null = null;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in'));
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealObserver?.unobserve(entry.target);
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => revealObserver?.observe(el));
    }

    /* 4. Ambient drifting sky-blue & gold starfield canvas (#fx) */
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let particles: StarParticle[] = [];
    let width = 0;
    let height = 0;
    let pointerX = -999;
    let pointerY = -999;
    let rafId = 0;
    let active = true;

    const resizeCanvas = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = width < 768 ? 28 : Math.min(68, Math.floor(width / 24));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.7 + 0.55,
        vx: (Math.random() - 0.5) * 0.34,
        vy: -Math.random() * 0.32 - 0.08,
        a: Math.random() * 0.52 + 0.24,
        tw: Math.random() * Math.PI * 2,
        sky: i % 3 !== 0,
      }));
    };

    const drawFrame = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 130) {
          p.x += (dx / dist) * 1.65;
          p.y += (dy / dist) * 1.65;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.tw += 0.028;

        if (p.y < -5) {
          p.y = height + 5;
          p.x = Math.random() * width;
        }
        if (p.x < -5) p.x = width + 5;
        if (p.x > width + 5) p.x = -5;

        const alpha = Math.max(0.14, Math.min(0.88, p.a + Math.sin(p.tw) * 0.2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.sky ? `rgba(120,210,255,${alpha})` : `rgba(252,217,120,${alpha})`;
        ctx.fill();
      }
    };

    const loop = () => {
      if (!active) return;
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const handleCanvasPointer = (ev: PointerEvent) => {
      pointerX = ev.clientX;
      pointerY = ev.clientY;
    };

    const handleVisibility = () => {
      active = !document.hidden;
      if (active && !reducedMotion && ctx) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(loop);
      }
    };

    if (canvas && ctx) {
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
      window.addEventListener('pointermove', handleCanvasPointer, { passive: true });
      document.addEventListener('visibilitychange', handleVisibility);
      if (reducedMotion) {
        drawFrame();
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      revealObserver?.disconnect();
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      window.removeEventListener('scroll', handleScrollClear);
      document.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handleCanvasPointer);
      document.removeEventListener('visibilitychange', handleVisibility);
      setHoverCard(null);
    };
  }, []);

  return (
    <>
      <div className="smh-nebula" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        id="fx"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-80"
      />
      <div ref={progRef} id="prog" className="smh-prog" aria-hidden="true" />
    </>
  );
}
