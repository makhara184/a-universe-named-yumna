import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, ChevronDown, Sparkles, Star, Wind } from 'lucide-react';
import { MusicControl } from '../MusicControl';
import { Ornament } from '../ui';
import { useContent } from '../../context/ContentContext';
import { assetUrl, cn } from '../../lib/utils';
import { Fireworks } from './Fireworks';

const LINES = [
  'Somewhere in this endless universe...',
  'On a beautiful January morning...',
  'A very special girl came into this world.',
  'And today, the entire universe has something to celebrate.'
];

/** When each line appears, and when the birthday cake scene takes over. */
const LINE_STARTS = [350, 3000, 5650, 8300];
const CAKE_AT = 11300;

type OpeningPhase = 'lines' | 'cake' | 'ready';

const PETALS = Array.from({ length: 14 }, (_, index) => ({
  left: (index * 7.3 + 4) % 96,
  delay: (index * 1.7) % 14,
  duration: 12 + (index % 5) * 2.4,
  size: 7 + (index % 4) * 2.4,
  drift: index % 2 === 0 ? 46 : -38,
  rotate: (index % 2 === 0 ? 1 : -1) * (160 + index * 24)
}));

const WISH_SPARKLES = Array.from({ length: 22 }, (_, index) => ({
  left: 12 + ((index * 37) % 76),
  delay: (index % 11) * 0.12,
  duration: 2.6 + (index % 5) * 0.5,
  size: 3 + (index % 4) * 1.6,
  rise: 110 + (index % 6) * 26,
  sway: index % 2 === 0 ? 26 : -22
}));

/** Soft streams of air that sweep across the candle flames. */
const GUST_STREAKS = Array.from({ length: 9 }, (_, index) => ({
  top: 6 + (index % 5) * 5.5,
  left: (index * 13) % 64,
  width: 64 + (index % 4) * 26,
  height: 3 + (index % 3) * 1.6,
  delay: (index % 5) * 70,
  duration: 620 + (index % 4) * 120
}));

const GUST_PUFFS = Array.from({ length: 7 }, (_, index) => ({
  top: 4 + ((index * 4.3) % 26),
  left: 8 + ((index * 17) % 70),
  size: 46 + (index % 4) * 18,
  delay: 20 + (index % 4) * 70,
  duration: 760 + (index % 3) * 110
}));

function CornerFiligree({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 90" fill="none" className={className} aria-hidden="true">
      <path d="M5 85V40C5 20 20 5 40 5h45" stroke="currentColor" strokeWidth="1.1" />
      <path d="M14 85V44c0-16 14-30 30-30h41" stroke="currentColor" strokeWidth="0.7" opacity="0.65" />
      <path d="M32 36c5-9 12-13 22-13M17 52c7-2 12-7 16-14" stroke="currentColor" strokeWidth="0.8" opacity="0.8" />
      <path d="M42 29c1.8 5.6 3.9 7.7 9.5 9.6-5.6 1.9-7.7 4-9.5 9.6-1.8-5.6-3.9-7.7-9.5-9.6 5.6-1.9 7.7-4 9.5-9.6Z" fill="currentColor" />
      <circle cx="19" cy="19" r="2" fill="currentColor" />
    </svg>
  );
}

function PetalRain() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className="opening-petal"
          style={{
            left: `${petal.left}%`,
            width: `${petal.size}px`,
            height: `${petal.size * 1.55}px`,
            animationDelay: `-${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
            ['--petal-drift' as string]: `${petal.drift}px`,
            ['--petal-rotate' as string]: `${petal.rotate}deg`
          }}
        />
      ))}
    </div>
  );
}

export function DiaryOpening({
  ready: startReady = false,
  onOpen
}: {
  ready?: boolean;
  onOpen: () => void;
}) {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const name = content.people.herName;
  const [phase, setPhase] = useState<OpeningPhase>(() => (startReady ? 'ready' : reduce ? 'cake' : 'lines'));
  const [lineIndex, setLineIndex] = useState(0);
  const [wished, setWished] = useState(() => startReady);
  const [blowing, setBlowing] = useState(false);
  const [opening, setOpening] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<number | null>(null);
  const blowTimer = useRef<number | null>(null);
  const sceneTimers = useRef<number[]>([]);

  useEffect(() => {
    if (startReady) {
      setPhase('ready');
      setWished(true);
      return;
    }
    if (reduce) {
      // Reduced motion skips the timed text sequence, but the candles still start
      // lit and go out only when she chooses to blow them.
      setPhase('cake');
      setLineIndex(LINES.length - 1);
      return;
    }
    sceneTimers.current = [
      ...LINE_STARTS.map((delay, index) =>
        window.setTimeout(() => {
          setLineIndex(index);
        }, delay)
      ),
      window.setTimeout(() => setPhase('cake'), CAKE_AT)
    ];
    return () => {
      sceneTimers.current.forEach((timer) => window.clearTimeout(timer));
      sceneTimers.current = [];
    };
  }, [startReady, reduce]);

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
      if (blowTimer.current) window.clearTimeout(blowTimer.current);
      sceneTimers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const clearSceneTimers = () => {
    sceneTimers.current.forEach((timer) => window.clearTimeout(timer));
    sceneTimers.current = [];
  };

  const skipIntro = () => {
    clearSceneTimers();
    setPhase('cake');
    setLineIndex(LINES.length - 1);
  };

  const makeWish = () => {
    if (wished || blowing) return;
    if (reduce) {
      setWished(true);
      setPhase('ready');
      return;
    }
    // A gentle puff of air crosses the cake, the flames flicker, then they go out.
    setBlowing(true);
    if (blowTimer.current) window.clearTimeout(blowTimer.current);
    blowTimer.current = window.setTimeout(() => {
      setBlowing(false);
      setWished(true);
      setPhase('ready');
    }, 1050);
  };

  const open = () => {
    if (opening) return;
    setOpening(true);
    openTimer.current = window.setTimeout(() => onOpen(), reduce ? 60 : 1150);
  };

  const showCake = phase !== 'lines';
  const showReady = phase === 'ready';
  const line = LINES[lineIndex];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="A birthday opening for Yumna"
      tabIndex={-1}
      className="diary-opening fixed inset-0 z-[100] overflow-y-auto overflow-x-hidden bg-[#070A1B] text-ivory outline-none"
    >
      {/* Real night-sky photograph: static, never animated or rotated. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <img
          src={assetUrl('/images/opening-sky.jpg')}
          alt=""
          className="h-full w-full object-cover object-center opacity-[0.78]"
          draggable={false}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,8,24,0.68)_0%,rgba(10,9,28,0.4)_34%,rgba(36,10,26,0.62)_78%,rgba(8,5,15,0.92)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,transparent_18%,rgba(5,6,20,0.66)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent,rgba(64,14,38,0.35))]" />
        <CornerFiligree className="absolute left-4 top-4 h-16 w-16 text-gold/30 sm:left-7 sm:top-7 sm:h-24 sm:w-24" />
        <CornerFiligree className="absolute right-4 top-4 h-16 w-16 rotate-90 text-gold/30 sm:right-7 sm:top-7 sm:h-24 sm:w-24" />
        <CornerFiligree className="absolute bottom-4 right-4 h-16 w-16 rotate-180 text-gold/30 sm:bottom-7 sm:right-7 sm:h-24 sm:w-24" />
        <CornerFiligree className="absolute bottom-4 left-4 h-16 w-16 -rotate-90 text-gold/30 sm:bottom-7 sm:left-7 sm:h-24 sm:w-24" />
      </div>

      <Fireworks intensity={wished && showReady ? 'grand' : 'soft'} active={!opening || !reduce} />
      <PetalRain />

      <AnimatePresence>
        {opening && !reduce && (
          <motion.div
            key="door-of-light"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[8]"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(255,247,228,1) 0%, rgba(244,220,229,0.9) 22%, rgba(214,180,119,0.58) 46%, transparent 74%)'
            }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.96, 0.55, 0], scale: [0.4, 1.05, 1.5, 2.1] }}
            transition={{ duration: 1.15, times: [0, 0.28, 0.66, 1], ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col px-5 py-4 sm:px-8 sm:py-6">
        <header className="flex items-center justify-between gap-3">
          <p className="eyebrow flex items-center gap-2 text-gold/85 drop-shadow-[0_1px_8px_rgba(5,6,20,0.95)]">
            <span aria-hidden="true">✦</span>
            {content.meta.siteName}
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full border border-gold/25 bg-[#160b1d]/55 pr-1 backdrop-blur-sm">
              <MusicControl />
            </div>
            {phase === 'lines' && !startReady && (
              <button
                type="button"
                onClick={skipIntro}
                className="inline-flex min-h-10 items-center rounded-full border border-ivory/15 bg-white/[0.05] px-4 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/70 backdrop-blur transition-colors hover:border-gold/50 hover:text-gold"
              >
                Skip intro
              </button>
            )}
          </div>
        </header>

        <main className="grid flex-1 items-center gap-3 py-2 sm:gap-6 sm:py-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          {/* Words */}
          <section className="order-1 flex min-h-[15rem] flex-col items-center justify-center text-center sm:min-h-[17rem] lg:min-h-[30rem] lg:items-start lg:text-left">
            <AnimatePresence mode="wait">
              {phase === 'lines' ? (
                <motion.div
                  key={`line-${lineIndex}`}
                  initial={{ opacity: 0, y: reduce ? 0 : 20, filter: reduce ? 'none' : 'blur(9px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: reduce ? 0 : -14, filter: reduce ? 'none' : 'blur(7px)' }}
                  transition={{ duration: reduce ? 0.15 : 1.05, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <p className="eyebrow text-gold/70">16 January · A birthday diary</p>
                  <p className="mx-auto mt-5 max-w-xl text-balance font-display text-[2rem] leading-[1.14] text-ivory sm:text-[2.75rem] lg:mx-0 lg:text-[3.25rem]">
                    {line}
                  </p>
                  <div className="mt-7 flex items-center justify-center gap-2 lg:justify-start" aria-hidden="true">
                    {LINES.map((_, index) => (
                      <span
                        key={index}
                        className={cn(
                          'h-1 rounded-full transition-all duration-700',
                          index === lineIndex ? 'w-9 bg-gold' : index < lineIndex ? 'w-2.5 bg-gold/55' : 'w-2.5 bg-ivory/20'
                        )}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="celebration"
                  initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: reduce ? 0.15 : 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <p className="eyebrow flex items-center justify-center gap-2 text-gold/85 drop-shadow-[0_1px_8px_rgba(5,6,20,0.95)] lg:justify-start">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Today, the whole sky is celebrating you
                  </p>
                  <h1 className="mt-3 text-balance font-display text-[2.35rem] font-semibold uppercase leading-[0.98] tracking-[0.06em] text-ivory drop-shadow-[0_3px_18px_rgba(5,6,20,0.8)] sm:text-[3.2rem] lg:text-[3.75rem]">
                    Happy Birthday,
                    <span className="gold-foil mt-1 block font-script text-[1.42em] normal-case leading-[0.95] tracking-normal">
                      {name}
                    </span>
                  </h1>
                  <Ornament className="mt-5 lg:!justify-start" tone="gold" />

                  {showReady ? (
                    <motion.div
                      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduce ? 0.15 : 0.8, delay: reduce ? 0 : 0.35 }}
                    >
                      <p className="mx-auto mt-5 max-w-md font-display text-[1.3rem] italic leading-[1.55] text-ivory/85 sm:text-[1.5rem] lg:mx-0">
                        “A little universe, created just for you.”
                      </p>
                      <p className="mx-auto mt-3 hidden max-w-md text-[14px] leading-relaxed text-ivory/60 sm:block sm:text-[15px] lg:mx-0">
                        {wished
                          ? 'Your wish is on its way. Now open the diary and turn the first page slowly.'
                          : 'Sixteen chapters, one garden, a sky full of stars, and a letter saved for the very last page.'}
                      </p>
                      {!opening && (
                        <motion.button
                          type="button"
                          onClick={open}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: reduce ? 0.15 : 0.7, delay: reduce ? 0 : 0.55 }}
                          className="group relative mx-auto mt-6 inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full border border-gold/80 bg-gradient-to-b from-[#f3ddb0] via-[#d6b477] to-[#b88d52] px-7 text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary shadow-[0_0_55px_-10px_rgba(214,180,119,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_70px_-8px_rgba(214,180,119,1)] sm:px-9 sm:text-xs lg:mx-0"
                        >
                          <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                          <BookOpen className="relative h-4 w-4" aria-hidden="true" />
                          <span className="relative">Open your diary</span>
                        </motion.button>
                      )}
                    </motion.div>
                  ) : (
                    <div>
                      <p className="mx-auto mt-5 max-w-md font-display text-[1.22rem] italic leading-[1.55] text-ivory/80 sm:text-[1.4rem] lg:mx-0">
                        Close your eyes for a second. Make a wish. Then blow the candles and let them carry it up to the stars.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                        <button
                          type="button"
                          onClick={makeWish}
                          disabled={blowing}
                          className="group relative inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full border border-gold/80 bg-gradient-to-b from-[#f3ddb0] via-[#d6b477] to-[#b88d52] px-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary shadow-[0_0_55px_-10px_rgba(214,180,119,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_70px_-8px_rgba(214,180,119,1)] disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 sm:px-10 sm:text-xs"
                        >
                          <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                          <Star className="relative h-4 w-4" aria-hidden="true" />
                          <span className="relative">Make a wish</span>
                          <Sparkles className="relative h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={makeWish}
                          disabled={blowing}
                          aria-label={blowing ? 'Blowing the candles' : 'Blow the candles'}
                          className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-gold/50 bg-white/[0.06] px-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/85 backdrop-blur transition-all duration-300 hover:border-gold hover:text-gold disabled:cursor-wait disabled:opacity-70 sm:text-[11px]"
                        >
                          <Wind className={cn('h-4 w-4', blowing ? 'text-gold' : 'text-gold/80')} aria-hidden="true" />
                          <span>{blowing ? 'Blowing…' : 'Blow the candles'}</span>
                        </button>
                      </div>
                      <p className="mt-4 hidden text-[10px] uppercase tracking-[0.2em] text-ivory/40 sm:block">
                        No microphone needed · just a quiet wish and a tap
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Cake */}
          <section className="order-2 flex items-center justify-center">
            <motion.div
              initial={false}
              animate={{
                opacity: phase === 'lines' ? 0.62 : 1,
                scale: phase === 'cake' ? 1.015 : 1,
                filter: phase === 'lines' && !reduce ? 'blur(1.5px)' : 'blur(0px)'
              }}
              transition={{ duration: reduce ? 0.15 : 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-[min(62vw,236px)] sm:w-[min(62vw,340px)] lg:w-[min(34vw,390px)]"
            >
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute left-1/2 top-[46%] h-[88%] w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-1000',
                  wished
                    ? 'bg-[radial-gradient(circle,rgba(244,220,229,0.36),rgba(214,180,119,0.2)_44%,transparent_72%)]'
                    : 'bg-[radial-gradient(circle,rgba(255,205,120,0.5),rgba(217,155,177,0.25)_46%,transparent_72%)]'
                )}
              />
              <div aria-hidden="true" className="absolute -inset-2 rounded-[2.4rem] border border-gold/30 sm:-inset-3" />
              <div aria-hidden="true" className="absolute -inset-4 rounded-[2.8rem] border border-dashed border-gold/15 sm:-inset-6" />

              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1.9rem] border border-gold/45 bg-[#120817] shadow-[0_45px_110px_-35px_rgba(0,0,0,0.95)] sm:rounded-[2.2rem]">
                <img
                  src={assetUrl('/images/cake-lit.jpg')}
                  alt="An ivory and dusty pink birthday cake with gold details, roses and glowing candles"
                  className={cn(
                    'absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms]',
                    wished ? 'opacity-0' : 'opacity-100',
                    blowing && 'cake-blowing'
                  )}
                  draggable={false}
                />
                <img
                  src={assetUrl('/images/cake-wish.jpg')}
                  alt="The birthday cake with its candles gently blown out and soft wisps of smoke rising"
                  className={cn(
                    'absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms]',
                    wished ? 'opacity-100' : 'opacity-0'
                  )}
                  draggable={false}
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,24,0.22)_0%,transparent_26%,transparent_74%,rgba(7,6,16,0.62)_100%)]" />

                {!wished && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'cake-flame-glow pointer-events-none absolute inset-0 transition-opacity duration-500',
                      blowing && 'opacity-30'
                    )}
                  />
                )}

                {/* A soft puff of air that sweeps across the candles. */}
                <AnimatePresence>
                  {blowing && (
                    <motion.div
                      key="air-gust"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.35 } }}
                    >
                      {GUST_PUFFS.map((puff, index) => (
                        <span
                          key={`puff-${index}`}
                          className="cake-gust-puff"
                          style={{
                            top: `${puff.top}%`,
                            left: `${puff.left}%`,
                            width: `${puff.size}px`,
                            height: `${puff.size * 0.62}px`,
                            animationDelay: `${puff.delay}ms`,
                            animationDuration: `${puff.duration}ms`
                          }}
                        />
                      ))}
                      {GUST_STREAKS.map((streak, index) => (
                        <span
                          key={`streak-${index}`}
                          className="cake-gust"
                          style={{
                            top: `${streak.top}%`,
                            left: `${streak.left}%`,
                            width: `${streak.width}px`,
                            height: `${streak.height}px`,
                            animationDelay: `${streak.delay}ms`,
                            animationDuration: `${streak.duration}ms`
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {wished && showReady && !reduce && (
                    <div key="wish-sparkles" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                      {WISH_SPARKLES.map((sparkle, index) => (
                        <motion.span
                          key={index}
                          className="absolute bottom-[34%] rounded-full bg-[#FFE9BE] shadow-[0_0_12px_4px_rgba(246,217,153,0.6)]"
                          style={{ left: `${sparkle.left}%`, width: sparkle.size, height: sparkle.size }}
                          initial={{ opacity: 0, y: 0, x: 0, scale: 0.4 }}
                          animate={{ opacity: [0, 1, 0.8, 0], y: -sparkle.rise, x: [0, sparkle.sway, 0], scale: [0.4, 1.1, 0.7] }}
                          transition={{ duration: sparkle.duration, delay: sparkle.delay, repeat: 2, ease: 'easeOut' }}
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>

                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 sm:inset-x-6 sm:bottom-5">
                  <span className="rounded-full border border-gold/35 bg-[#140812]/70 px-3 py-1.5 text-[8px] font-medium uppercase tracking-[0.2em] text-gold/90 backdrop-blur-sm sm:text-[9px]">
                    For {name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-[#140812]/70 px-3 py-1.5 text-[8px] font-medium uppercase tracking-[0.2em] text-ivory/75 backdrop-blur-sm sm:text-[9px]">
                    <Star className="h-2.5 w-2.5 text-gold" aria-hidden="true" />
                    16 January
                  </span>
                </div>
              </div>

              <AnimatePresence>
                {showCake && !wished && (
                  <motion.p
                    key="wish-hint"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: reduce ? 0.15 : 0.6 }}
                    className="mt-4 text-center font-script text-[1.55rem] leading-none text-gold sm:text-[1.8rem]"
                  >
                    make a wish, {name.toLowerCase()}
                  </motion.p>
                )}
                {showReady && wished && (
                  <motion.p
                    key="wish-done"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0.15 : 0.7, delay: reduce ? 0 : 0.2 }}
                    className="mt-4 text-center font-script text-[1.55rem] leading-none text-gold sm:text-[1.8rem]"
                  >
                    your wish is already on its way
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[9px] uppercase tracking-[0.2em] text-ivory/35 sm:text-[10px]">
          <span>For {name} · with all my love</span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <ChevronDown className="h-3 w-3 -rotate-90" aria-hidden="true" />
            Best with sound on · music starts only when you choose
          </span>
        </footer>
      </div>

      <p className="sr-only" aria-live="polite">
        {phase === 'lines'
          ? line
          : showReady
            ? `Happy Birthday, ${name}. A little universe, created just for you. Open your diary when you are ready.`
            : `Happy Birthday, ${name}. Make a wish.`}
      </p>
    </div>
  );
}
