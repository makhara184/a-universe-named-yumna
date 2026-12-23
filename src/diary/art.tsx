import { useId } from 'react';
import { Flower2, Sparkles, Star } from 'lucide-react';

/** A small pressed-flower sprig used on the mother's chapter and chapter dividers. */
export function PressedFlower({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 160 200" fill="none" className={className} aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M82 194C78 150 84 108 95 66" stroke="#9A7A50" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M81 162c-20-4-33-16-36-34 20 2 32 14 36 34ZM85 140c18-5 30-17 33-34-19 3-30 15-33 34ZM91 108c-14-4-23-13-26-27 15 2 24 12 26 27Z" fill="#B89A6A" opacity="0.9" />
      <g transform="translate(96 58)">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <ellipse key={angle} cx="0" cy="-21" rx="11" ry="21" fill="#D99BB1" opacity="0.88" transform={`rotate(${angle})`} />
        ))}
        <circle r="10" fill="#D6B477" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle key={angle} cx="0" cy="-5" r="1.8" fill="#8E5E2C" transform={`rotate(${angle})`} />
        ))}
      </g>
      <g transform="translate(58 96) scale(0.72)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-19" rx="10" ry="19" fill="#F4DCE5" opacity="0.92" transform={`rotate(${angle})`} />
        ))}
        <circle r="8" fill="#D6B477" />
      </g>
      <g transform="translate(128 118) scale(0.56)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-19" rx="10" ry="19" fill="#E7B9CA" opacity="0.9" transform={`rotate(${angle})`} />
        ))}
        <circle r="8" fill="#B88D52" />
      </g>
    </svg>
  );
}

/** Hand-drawn crescent Moon used as a small diary page motif. */
export function CrescentMoon({ className }: { className?: string }) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-label="A waxing crescent Moon, lit on the right side">
      <defs>
        <radialGradient id={`moonlit-${id}`} cx="66%" cy="42%" r="70%">
          <stop offset="0" stopColor="#fff9e8" />
          <stop offset="0.55" stopColor="#f0dfbd" />
          <stop offset="1" stopColor="#c6a777" />
        </radialGradient>
        <radialGradient id={`moonglow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0.45" stopColor="#f1d7a4" stopOpacity="0.42" />
          <stop offset="1" stopColor="#f1d7a4" stopOpacity="0" />
        </radialGradient>
        <filter id={`moonblur-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <mask id={`moonmask-${id}`}>
          <rect width="240" height="240" fill="black" />
          <circle cx="120" cy="120" r="76" fill="white" />
          <circle cx="101" cy="117" r="74" fill="black" filter={`url(#moonblur-${id})`} />
        </mask>
        <pattern id={`moongrain-${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="5" r="1.1" fill="#7f6340" opacity="0.22" />
          <circle cx="13" cy="11" r="0.8" fill="#7f6340" opacity="0.18" />
          <circle cx="8" cy="16" r="0.6" fill="#7f6340" opacity="0.16" />
        </pattern>
      </defs>
      <circle cx="120" cy="120" r="118" fill={`url(#moonglow-${id})`} />
      <circle cx="120" cy="120" r="76" fill="#24151f" stroke="#d6b477" strokeOpacity="0.28" strokeWidth="0.8" />
      <g mask={`url(#moonmask-${id})`}>
        <circle cx="120" cy="120" r="76" fill={`url(#moonlit-${id})`} />
        <circle cx="120" cy="120" r="76" fill={`url(#moongrain-${id})`} />
        <circle cx="152" cy="92" r="13" fill="#b9996e" opacity="0.2" />
        <circle cx="163" cy="137" r="9" fill="#b9996e" opacity="0.18" />
        <circle cx="140" cy="165" r="7" fill="#b9996e" opacity="0.2" />
      </g>
      <circle cx="120" cy="120" r="76" fill="none" stroke="#f4dce5" strokeOpacity="0.16" strokeWidth="0.7" />
    </svg>
  );
}

/** A small, gentle line-art penguin — one of the two names kept for Yumna. */
export function PenguinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 8c-8.6 0-15 6.8-15 17 0 5.5 1.4 10 4.2 13.7L19 49.4c-.5 2.7 1.2 4.6 3.7 4.6 3 0 5-2.4 5.9-7.2h6.8c.9 4.8 2.9 7.2 5.9 7.2 2.5 0 4.2-1.9 3.7-4.6l-2.2-10.7C45.6 35 48 30.5 48 25 48 14.8 41.6 8 32 8Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path
        d="M32 20.5c-4.8 0-8 3.9-8 9.8 0 4.6 1.3 8.5 3.7 11.8h8.6c2.4-3.3 3.7-7.2 3.7-11.8 0-5.9-3.2-9.8-8-9.8Z"
        fill="#FFF7F0"
        opacity="0.9"
      />
      <circle cx="28.4" cy="24" r="1.45" fill="currentColor" />
      <circle cx="35.6" cy="24" r="1.45" fill="currentColor" />
      <path d="M29.6 28.2h4.8L32 31.4l-2.4-3.2Z" fill="#D6B477" />
      <path d="M23 51.8c-3.4 1-6.2.8-8.6-.5M41 51.8c3.4 1 6.2.8 8.6-.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

/** A small leaping dolphin — the other name kept for Yumna. */
export function DolphinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 76 52" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 36c10-2 17-9 23-18 4-6 9-10 15-11-1 5 0 9 3 12 5-1 10-1 15 2-4 1-7 3-9 6 5 2 10 2 15 0-3 5-8 10-15 12-8 2-15-1-20-6-4 3-9 5-15 5 3-2 5-4 6-7-5 4-10 6-18 5Z"
        fill="currentColor"
      />
      <circle cx="43.5" cy="19" r="1.2" fill="#FFF7F0" opacity="0.85" />
      <path d="M18 43c8 4 18 5 28 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

/** A tiny row of four-point stars used as a quiet chapter ornament. */
export function StarDots({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 24" fill="none" className={className} aria-hidden="true">
      {[
        [14, 12, 4],
        [38, 12, 6],
        [60, 12, 8.5],
        [82, 12, 6],
        [106, 12, 4]
      ].map(([x, y, r], index) => (
        <path
          key={index}
          d={`M${x} ${y - r} C${x + r * 0.2} ${y - r * 0.2} ${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} C${x + r * 0.2} ${y + r * 0.2} ${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} C${x - r * 0.2} ${y + r * 0.2} ${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} C${x - r * 0.2} ${y - r * 0.2} ${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`}
          fill="currentColor"
          opacity={index === 2 ? 1 : 0.72}
        />
      ))}
    </svg>
  );
}

/** Decorative book-style divider used inside chapter overlays. */
export function ChapterCrest({ theme }: { theme: string }) {
  const Icon = theme === 'garden' || theme === 'mother' ? Flower2 : theme === 'sky' || theme === 'prologue' || theme === 'final' ? Star : Sparkles;
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-current/25 bg-white/10">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}
