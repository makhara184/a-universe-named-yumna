import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, SlidersHorizontal, Volume2, VolumeX, Music2 } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { cn } from '../lib/utils';

export function MusicControl() {
  const music = useMusic();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative flex items-center gap-1">
      <button
        type="button"
        onClick={music.toggle}
        aria-label={music.playing ? 'Pause background music' : 'Play background music'}
        title={music.playing ? 'Pause music' : 'Play music'}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-white/[0.04] text-gold transition-all hover:border-gold/60 hover:bg-gold/10"
      >
        {music.playing && !music.muted ? (
          <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
            <span className="eq-bar h-4 w-[2px] rounded-full bg-gold" />
            <span className="eq-bar h-4 w-[2px] rounded-full bg-gold" />
            <span className="eq-bar h-4 w-[2px] rounded-full bg-gold" />
          </span>
        ) : music.playing && music.muted ? (
          <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <Music2 className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Music settings"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex h-11 w-9 items-center justify-center rounded-full text-ivory/65 transition-colors hover:text-gold"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Music settings"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed right-4 top-[72px] z-[140] w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-gold/25 bg-secondary/95 p-5 text-ivory shadow-card backdrop-blur-xl sm:absolute sm:right-0 sm:top-[calc(100%+10px)]"
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold',
                  music.playing && 'shadow-[0_0_24px_-6px_rgba(214,180,119,0.7)]'
                )}
              >
                <Music2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="eyebrow text-gold/70">{music.playing ? 'Now playing' : 'Background music'}</p>
                <p className="mt-1 truncate font-display text-xl text-ivory">{music.trackTitle}</p>
                <p className="truncate text-xs text-ivory/55">{music.trackArtist}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={music.toggle}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gold px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-secondary transition-colors hover:bg-[#e6c88f]"
              >
                {music.playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                {music.playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={music.toggleMute}
                aria-label={music.muted ? 'Unmute music' : 'Mute music'}
                aria-pressed={music.muted}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold/10"
              >
                {music.muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>

            <label className="mt-4 block">
              <span className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-ivory/60">
                <span>Volume</span>
                <span>{Math.round(music.volume * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(music.volume * 100)}
                onChange={(event) => music.setVolume(Number(event.target.value) / 100)}
                className="mt-2 h-6 w-full cursor-pointer"
                aria-label="Music volume"
              />
            </label>

            {music.error && (
              <p role="alert" className="mt-3 rounded-lg border border-accent/25 bg-accent/10 px-3 py-2 text-xs leading-relaxed text-ivory/80">
                {music.error}
              </p>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-ivory/45">
              {music.hasCustomTrack
                ? 'Your uploaded track plays on repeat.'
                : 'A quiet ambient interlude. No sound plays until you press play.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
