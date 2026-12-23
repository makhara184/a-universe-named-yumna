import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '../lib/utils';

type Variant = 'night' | 'ivory' | 'garden' | 'gold';

interface AtmosphereProps {
  variant?: Variant;
  density?: number;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  speed: number;
  phase: number;
  warm: boolean;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  rot: number;
  vr: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  color: string;
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

interface Orb {
  x: number;
  y: number;
  r: number;
  phase: number;
  color: string;
  alpha: number;
}

const PETAL_COLORS = ['#D99BB1', '#F4DCE5', '#D6B477', '#C47B97'];
const FLY_COLORS = ['#F2D7A0', '#FFE9B8', '#F4DCE5', '#D6B477'];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function buildScene(variant: Variant, count: number, compact: boolean) {
  const starRatio = variant === 'garden' ? 0.4 : variant === 'ivory' ? 0.55 : 0.8;
  const petalRatio = compact ? 0.1 : variant === 'garden' ? 0.16 : 0.14;
  const flyRatio = variant === 'garden' || variant === 'gold' ? 0.28 : 0;

  const stars: Star[] = Array.from({ length: Math.round(count * starRatio) }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(0.5, 1.7),
    base: rand(0.2, 0.75),
    speed: rand(0.4, 1.6),
    phase: rand(0, Math.PI * 2),
    warm: Math.random() > 0.55
  }));

  const petals: Petal[] = Array.from({ length: Math.max(3, Math.round(count * petalRatio)) }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: rand(4, 10),
    vy: rand(7, 19),
    vx: rand(-9, 5),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.5, 0.5),
    sway: rand(8, 24),
    swaySpeed: rand(0.4, 0.9),
    phase: rand(0, Math.PI * 2),
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    alpha: variant === 'ivory' ? rand(0.25, 0.5) : rand(0.25, 0.62)
  }));

  const fireflies: Firefly[] = Array.from({ length: Math.round(count * flyRatio) }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: rand(-7, 7) / 1000,
    vy: rand(-5, 5) / 1000,
    r: rand(1, 2.4),
    phase: rand(0, Math.PI * 6),
    speed: rand(0.8, 2),
    color: FLY_COLORS[Math.floor(Math.random() * FLY_COLORS.length)]
  }));

  const orbColors =
    variant === 'ivory'
      ? ['#F4DCE5', '#E8C98F', '#FFF1E0']
      : ['#B34E75', '#D6B477', '#7C2348'];

  const orbs: Orb[] = Array.from({ length: compact ? 2 : 3 }, (_, index) => ({
    x: index === 0 ? 0.18 : index === 1 ? 0.82 : 0.55,
    y: index === 0 ? 0.2 : index === 1 ? 0.75 : 0.42,
    r: variant === 'ivory' ? rand(180, 280) : rand(170, 330),
    phase: rand(0, Math.PI * 2),
    color: orbColors[index % orbColors.length],
    alpha: variant === 'ivory' ? 0.22 : 0.16
  }));

  return { stars, petals, fireflies, orbs };
}

export function Atmosphere({ variant = 'night', density = 1, className }: AtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    if (!ctx || !parent) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let compact = false;
    let scene = buildScene(variant, 40, false);
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let pageVisible = !document.hidden;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, Math.max(rect.height, canvas.parentElement === parent ? rect.height : 1));
      compact = width < 640;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = (width * height) / 15000;
      const count = Math.max(16, Math.min(compact ? 70 : 150, Math.round(area))) * density;
      scene = buildScene(variant, count, compact);
      if (reduce) draw(0);
    };

    const drawPetal = (p: Petal, t: number) => {
      const x = p.x * (width + 50) - 25 + Math.sin(t * p.swaySpeed + p.phase) * p.sway;
      const y = p.y * (height + 40) - 20;
      const alpha = p.alpha * (0.72 + 0.28 * Math.sin(t * 0.9 + p.phase));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.45, p.size * 0.8, p.size * 0.65, 0, p.size);
      ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.65, -p.size * 0.95, -p.size * 0.45, 0, -p.size);
      ctx.fill();
      ctx.globalAlpha = Math.max(0, alpha * 0.5);
      ctx.strokeStyle = '#FFF7F0';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.65);
      ctx.lineTo(0, p.size * 0.65);
      ctx.stroke();
      ctx.restore();
    };

    const draw = (elapsed: number) => {
      ctx.clearRect(0, 0, width, height);

      // Soft luminous orbs
      for (const orb of scene.orbs) {
        const ox = orb.x * width + Math.sin(elapsed * 0.06 + orb.phase) * 24;
        const oy = orb.y * height + Math.cos(elapsed * 0.05 + orb.phase) * 18;
        const radius = orb.r * (compact ? 0.72 : 1);
        const pulse = 0.82 + 0.18 * Math.sin(elapsed * 0.25 + orb.phase);
        const gradient = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        gradient.addColorStop(0, orb.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = orb.alpha * pulse;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Stars
      for (const star of scene.stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * star.speed + star.phase);
        const alpha = star.base * twinkle * (variant === 'ivory' ? 0.5 : 1);
        const x = star.x * width;
        const y = star.y * height;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = star.warm ? '#F1D7A4' : '#FFF7F0';
        ctx.beginPath();
        ctx.arc(x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
        if (star.r > 1.25) {
          ctx.globalAlpha = Math.max(0, alpha * 0.45);
          ctx.strokeStyle = '#F1D7A4';
          ctx.lineWidth = 0.6;
          const glow = star.r * 3.4;
          ctx.beginPath();
          ctx.moveTo(x - glow, y);
          ctx.lineTo(x + glow, y);
          ctx.moveTo(x, y - glow);
          ctx.lineTo(x, y + glow);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Petals
      for (const p of scene.petals) drawPetal(p, elapsed);

      // Fireflies
      for (const fly of scene.fireflies) {
        const fx = fly.x * width;
        const fy = fly.y * height;
        const glow = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * fly.speed + fly.phase), 2);
        const radius = fly.r * 5.5;
        const gradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, radius);
        gradient.addColorStop(0, fly.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = glow * 0.45;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = glow;
        ctx.fillStyle = '#FFF7E4';
        ctx.beginPath();
        ctx.arc(fx, fy, fly.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const update = (dt: number) => {
      for (const p of scene.petals) {
        p.y += (p.vy * dt) / Math.max(1, height);
        p.x += (p.vx * dt) / Math.max(1, width);
        p.rot += p.vr * dt;
        if (p.y > 1.08) {
          p.y = -0.08;
          p.x = Math.random();
        }
        if (p.x < -0.08) p.x = 1.05;
        if (p.x > 1.08) p.x = -0.05;
      }
      for (const fly of scene.fireflies) {
        fly.x += fly.vx * dt * 60;
        fly.y += fly.vy * dt * 60;
        if (fly.x < 0.02 || fly.x > 0.98) fly.vx *= -1;
        if (fly.y < 0.04 || fly.y > 0.96) fly.vy *= -1;
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && pageVisible) {
        update(dt);
        draw(now / 1000);
      }
      raf = requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '100px' }
    );
    intersectionObserver.observe(canvas);
    const onVisibility = () => {
      pageVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    if (!reduce) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [variant, density, reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}

export function StarDust({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const stars = Array.from({ length: 26 }, (_, index) => ({
    left: `${(index * 37.7) % 100}%`,
    top: `${(index * 53.3) % 100}%`,
    size: index % 5 === 0 ? 3 : 2,
    delay: `${(index % 7) * 0.35}s`
  }));
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {stars.map((star, index) => (
        <span
          key={index}
          className={cn(
            'absolute rounded-full bg-gold shadow-[0_0_8px_rgba(214,180,119,0.9)]',
            !reduce && 'animate-twinkle'
          )}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: reduce ? undefined : star.delay
          }}
        />
      ))}
    </div>
  );
}
