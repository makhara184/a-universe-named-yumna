import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '../lib/utils';

interface TypewriterProps {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
  showSkip?: boolean;
  skipLabel?: string;
  skipClassName?: string;
}

/**
 * Types text when it scrolls into view. The full text is always available to
 * screen readers, and reduced-motion visitors see it immediately.
 */
export function Typewriter({
  text,
  className,
  speed = 14,
  startDelay = 350,
  showSkip = false,
  skipLabel = 'Show the whole letter',
  skipClassName
}: TypewriterProps) {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setCount(0);
    setDone(false);
    setStarted(false);
  }, [text]);

  useEffect(() => {
    if (reduce) {
      setStarted(true);
      setCount(text.length);
      setDone(true);
      return;
    }
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, reduce]);

  useEffect(() => {
    if (!started || reduce || done) return;
    let index = 0;

    const tick = () => {
      index = Math.min(text.length, index + 1);
      setCount(index);
      if (index >= text.length) {
        setDone(true);
        return;
      }
      timerRef.current = window.setTimeout(tick, speed);
    };

    timerRef.current = window.setTimeout(tick, startDelay);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [started, reduce, done, text, speed, startDelay]);

  const skip = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setCount(text.length);
    setDone(true);
  };

  return (
    <div ref={containerRef}>
      <p className={className}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">{text.slice(0, count)}</span>
        {!done && started && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.12em] animate-pulse bg-primary/70"
          />
        )}
      </p>
      {showSkip && started && !done && !reduce && (
        <button type="button" onClick={skip} className={cn('btn-ghost mt-3 !px-0 !text-[10px]', skipClassName)}>
          {skipLabel}
        </button>
      )}
    </div>
  );
}
