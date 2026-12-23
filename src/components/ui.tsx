import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

export function Ornament({ className, tone = 'gold' }: { className?: string; tone?: 'gold' | 'rose' | 'dark' }) {
  const color = tone === 'gold' ? 'text-gold' : tone === 'rose' ? 'text-accent' : 'text-primary';
  return (
    <div className={cn('flex items-center justify-center gap-3', color, className)} aria-hidden="true">
      <span className="h-px w-10 bg-current opacity-40 sm:w-16" />
      <svg width="46" height="16" viewBox="0 0 46 16" fill="none" className="opacity-90">
        <path d="M23 1.5c1.6 4.7 3.3 6.5 8 8-4.7 1.5-6.4 3.3-8 8-1.6-4.7-3.3-6.5-8-8 4.7-1.5 6.4-3.3 8-8Z" fill="currentColor" />
        <circle cx="7" cy="9.5" r="1.4" fill="currentColor" />
        <circle cx="39" cy="9.5" r="1.4" fill="currentColor" />
        <circle cx="1.5" cy="9.5" r="0.9" fill="currentColor" opacity="0.7" />
        <circle cx="44.5" cy="9.5" r="0.9" fill="currentColor" opacity="0.7" />
      </svg>
      <span className="h-px w-10 bg-current opacity-40 sm:w-16" />
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  script,
  description,
  align = 'center',
  light = false,
  className
}: {
  eyebrow?: string;
  title: string;
  script?: string;
  description?: string;
  align?: 'center' | 'left';
  light?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {eyebrow && (
        <p className={cn('eyebrow mb-4', light ? 'text-gold' : 'text-primary/55')}>{eyebrow}</p>
      )}
      <h2
        className={cn(
          'font-display text-[2.15rem] leading-[1.05] sm:text-5xl lg:text-[3.4rem]',
          light ? 'text-ivory' : 'text-primary'
        )}
      >
        {title}
      </h2>
      {script && (
        <p className={cn('mt-2 font-script text-3xl sm:text-4xl', light ? 'text-gold' : 'text-accent')}>
          {script}
        </p>
      )}
      <Ornament className={cn('mt-5', align === 'left' && 'justify-start')} tone={light ? 'gold' : 'rose'} />
      {description && (
        <p
          className={cn(
            'mt-5 text-[15px] leading-relaxed sm:text-base',
            light ? 'text-ivory/75' : 'text-ink/70',
            align === 'center' && 'mx-auto'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function ScriptEyebrow({
  children,
  light = false,
  className
}: {
  children: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-2 font-script text-2xl sm:text-[1.7rem]',
        light ? 'text-gold' : 'text-accent',
        className
      )}
    >
      <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Pill({
  children,
  tone = 'rose',
  className
}: {
  children: ReactNode;
  tone?: 'rose' | 'gold' | 'dark' | 'light';
  className?: string;
}) {
  const tones = {
    rose: 'border-accent/40 bg-accent/15 text-primary',
    gold: 'border-gold/40 bg-gold/15 text-[#7a5a2b]',
    dark: 'border-white/15 bg-white/10 text-ivory',
    light: 'border-primary/15 bg-white/70 text-primary/75'
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em]',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function BackButton({
  to,
  label = 'Back',
  light = false,
  className
}: {
  to: string;
  label?: string;
  light?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex min-h-11 items-center gap-2 rounded-full pr-4 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors',
        light ? 'text-ivory/70 hover:text-gold' : 'text-primary/65 hover:text-primary',
        className
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 group-hover:-translate-x-0.5',
          light ? 'border-gold/30 bg-white/5 group-hover:border-gold' : 'border-primary/20 bg-white/50 group-hover:border-primary'
        )}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M13 8H3m0 0 4-4M3 8l4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {label}
    </Link>
  );
}

export function InlineStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 1.8c1.4 6.1 3.9 8.6 10.2 10.2-6.3 1.6-8.8 4.1-10.2 10.2C10.6 16.1 8.1 13.6 1.8 12 8.1 10.4 10.6 7.9 12 1.8Z"
        fill="currentColor"
      />
    </svg>
  );
}
