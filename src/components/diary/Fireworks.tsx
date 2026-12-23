import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

type Intensity = 'soft' | 'grand';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  trail: boolean;
  twinkle: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  size: number;
}

const PALETTE = [
  '#F6D999',
  '#FFE9BE',
  '#F1C97A',
  '#E8B6C8',
  '#D99BB1',
  '#C97894',
  '#FFF7E4',
  '#E7B9CA'
];

function pickColor(): string {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)];
}

/**
 * A layered canvas fireworks display in champagne gold, blush and deep rose.
 * The canvas fades only its own trails, so the real sky photograph stays untouched underneath.
 * With reduced motion enabled it renders nothing.
 */
export function Fireworks({ intensity = 'soft', active = true }: { intensity?: Intensity; active?: boolean }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef<Intensity>(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    if (reduce || !active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let nextLaunch = 500;
    let elapsed = 0;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    const MAX_PARTICLES = 900;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const launchRocket = (grand: boolean, xOverride?: number) => {
      const x = xOverride ?? width * (0.1 + Math.random() * 0.8);
      const targetY = height * (grand ? 0.12 + Math.random() * 0.26 : 0.18 + Math.random() * 0.28);
      const fromY = height * (grand ? 0.78 : 0.7);
      const color = pickColor();
      rockets.push({
        x,
        y: fromY,
        vy: -(fromY - targetY) / (grand ? 0.95 : 0.85),
        targetY,
        color,
        size: grand ? 2.2 : 1.7
      });
    };

    const burst = (rocket: Rocket) => {
      const grand = intensityRef.current === 'grand';
      const count = Math.round((grand ? 72 : 44) + Math.random() * (grand ? 46 : 22));
      const base = rocket.color;
      const ringCount = Math.floor(count * 0.45);
      for (let i = 0; i < count && particles.length < MAX_PARTICLES; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.16;
        const isRing = i < ringCount;
        const speed = isRing
          ? (grand ? 3.2 : 2.2) + Math.random() * 0.8
          : (grand ? 0.7 : 0.5) + Math.random() * (grand ? 3.6 : 2.4);
        const life = (grand ? 78 : 62) + Math.random() * 42;
        const color = Math.random() < 0.32 ? pickColor() : base;
        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life,
          maxLife: life,
          size: Math.random() < 0.22 ? (grand ? 2.6 : 2) : grand ? 1.7 : 1.3,
          color,
          trail: Math.random() < (grand ? 0.5 : 0.3),
          twinkle: 0.04 + Math.random() * 0.08
        });
      }
      // A soft bright core for a brief, expensive-looking flash.
      for (let i = 0; i < 10 && particles.length < MAX_PARTICLES; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * Math.random() * 0.8,
          vy: Math.sin(angle) * Math.random() * 0.8,
          life: 24,
          maxLife: 24,
          size: 4.4,
          color: '#FFF3D6',
          trail: false,
          twinkle: 0.12
        });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(2.6, (now - last) / 16.67);
      last = now;
      elapsed += dt;
      const grand = intensityRef.current === 'grand';

      // Fade only what was drawn before, keeping the canvas transparent over the sky photo.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${grand ? 0.11 : 0.085})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      nextLaunch -= dt * 16.67;
      if (nextLaunch <= 0) {
        if (grand) {
          const roll = Math.random();
          if (roll > 0.82) {
            // A small fanfare of three bursts at different heights.
            launchRocket(true, width * (0.22 + Math.random() * 0.12));
            launchRocket(true, width * (0.66 + Math.random() * 0.12));
            launchRocket(true, width * (0.44 + Math.random() * 0.12));
            nextLaunch = 1150 + Math.random() * 700;
          } else {
            launchRocket(true);
            nextLaunch = 380 + Math.random() * 520;
          }
        } else {
          launchRocket(false);
          nextLaunch = 1450 + Math.random() * 1200;
        }
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.y += rocket.vy * dt;
        rocket.vy *= 1 + 0.004 * dt;
        // Sparkling launch trail
        for (let t = 0; t < 2; t += 1) {
          if (particles.length < MAX_PARTICLES) {
            const life = 18 + Math.random() * 14;
            particles.push({
              x: rocket.x + (Math.random() - 0.5) * 2,
              y: rocket.y + Math.random() * 8,
              vx: (Math.random() - 0.5) * 0.35,
              vy: 0.35 + Math.random() * 0.5,
              life,
              maxLife: life,
              size: 1.1 + Math.random() * 0.8,
              color: Math.random() < 0.4 ? '#F6D999' : '#FFF3D6',
              trail: false,
              twinkle: 0.06
            });
          }
        }
        ctx.beginPath();
        ctx.fillStyle = rocket.color;
        ctx.globalAlpha = 0.95;
        ctx.arc(rocket.x, rocket.y, rocket.size, 0, Math.PI * 2);
        ctx.fill();

        if (rocket.y <= rocket.targetY) {
          burst(rocket);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 1 - 0.018 * dt;
        p.vy *= 1 - 0.018 * dt;
        p.vy += 0.026 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const ratio = p.life / p.maxLife;
        const flicker = p.twinkle ? 0.72 + Math.sin(elapsed * 0.5 + p.life * 0.9) * 0.28 : 1;
        const alpha = Math.max(0, Math.min(1, ratio * 1.15)) * flicker;

        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = p.color;
        if (p.trail && ratio > 0.32) {
          ctx.beginPath();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 2.1, p.y - p.vy * 2.1);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + ratio * 0.5), 0, Math.PI * 2);
        ctx.fill();
        if (p.size > 1.8) {
          ctx.globalAlpha = alpha * 0.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reduce, active]);

  if (reduce || !active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[3] h-full w-full"
    />
  );
}
