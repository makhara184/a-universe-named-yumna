import { useEffect, useRef, useState } from 'react';

/** A soft rose-gold halo that follows a desktop pointer. The native cursor stays visible. */
export function CursorGlow() {
  const haloRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduce) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let raf = 0;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      const element = event.target as HTMLElement | null;
      const interactive = element?.closest('a, button, [role="button"], input, textarea, select, [data-cursor]');
      targetScale = interactive ? 1.85 : 1;
      if (!visible) {
        visible = true;
        currentX = targetX;
        currentY = targetY;
      }
    };
    const onLeave = () => {
      visible = false;
    };

    const render = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      scale += (targetScale - scale) * 0.12;
      const node = haloRef.current;
      if (node) {
        node.style.opacity = visible ? '1' : '0';
        node.style.transform = `translate3d(${currentX - 22}px, ${currentY - 22}px, 0) scale(${scale})`;
      }
      raf = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={haloRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9998] h-11 w-11 rounded-full border border-gold/45 opacity-0 mix-blend-screen shadow-[0_0_30px_rgba(217,155,177,0.25)] transition-opacity duration-300 will-change-transform"
      style={{ background: 'radial-gradient(circle, rgba(214,180,119,0.18) 0%, rgba(217,155,177,0.06) 45%, transparent 70%)' }}
    />
  );
}
