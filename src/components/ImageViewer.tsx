import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Photo } from '../types/content';
import { ArtImage } from './ArtImage';
import { cn } from '../lib/utils';

interface ImageViewerProps {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/** Accessible full-screen viewer with buttons, arrow keys, and swipe gestures. */
export function ImageViewer({ photos, index, onClose, onNavigate }: ImageViewerProps) {
  const open = index !== null && index >= 0 && index < photos.length;
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const directionRef = useRef(1);
  const reduce = useReducedMotion();

  // Refs keep the key listener stable while the visible photo changes.
  const indexRef = useRef(index);
  const lengthRef = useRef(photos.length);
  const onCloseRef = useRef(onClose);
  const onNavigateRef = useRef(onNavigate);
  indexRef.current = index;
  lengthRef.current = photos.length;
  onCloseRef.current = onClose;
  onNavigateRef.current = onNavigate;

  const go = (delta: number) => {
    const current = indexRef.current;
    const length = lengthRef.current;
    if (current === null || length < 2) return;
    directionRef.current = delta;
    onNavigateRef.current((current + delta + length) % length);
  };
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeButtonRef.current?.focus({ preventScroll: true }), 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goRef.current(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goRef.current(-1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  const photo = open && index !== null ? photos[index] : null;

  return createPortal(
    <AnimatePresence>
      {open && photo && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph viewer: ${photo.caption || 'photograph'}`}
          className="fixed inset-0 z-[120] flex flex-col bg-[#10040B]/95 text-ivory backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="flex shrink-0 items-center justify-between gap-4 px-4 pb-3 pt-4 sm:px-8">
            <span className="rounded-full border border-gold/20 bg-white/[0.04] px-3 py-1.5 text-[11px] tracking-[0.18em] text-gold/85">
              {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <p className="hidden truncate font-script text-2xl text-accent/85 sm:block">
              A moment worth keeping
            </p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-white/[0.04] text-gold transition-colors hover:bg-gold/15"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photograph"
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-secondary/70 text-gold backdrop-blur transition-colors hover:bg-gold/15 sm:left-5 sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <AnimatePresence mode="wait" custom={directionRef.current}>
              <motion.div
                key={photo.id}
                custom={directionRef.current}
                initial={{ opacity: 0, x: reduce ? 0 : directionRef.current * 46 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : directionRef.current * -36 }}
                transition={{ duration: reduce ? 0.18 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                drag={photos.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.16}
                onDragEnd={(_event, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
                className="flex h-full max-h-full w-full max-w-5xl cursor-grab items-center justify-center active:cursor-grabbing"
              >
                <figure className="flex max-h-full min-h-0 w-full flex-col items-center">
                  <div className="relative flex min-h-0 max-h-[58svh] w-full items-center justify-center overflow-hidden rounded-2xl border border-gold/20 bg-black/30 shadow-[0_30px_80px_-25px_rgba(0,0,0,0.9)] sm:max-h-[64svh]">
                    <ArtImage
                      src={photo.url}
                      alt={photo.caption || 'A photograph'}
                      eager
                      className="max-h-[58svh] w-full object-contain sm:max-h-[64svh]"
                      imgClassName="object-contain"
                    />
                  </div>
                  <figcaption className="no-scrollbar mt-4 max-h-[18svh] w-full max-w-2xl overflow-y-auto px-2 text-center">
                    {photo.caption && (
                      <p className="font-display text-xl leading-snug text-ivory sm:text-2xl">{photo.caption}</p>
                    )}
                    {photo.date && (
                      <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-gold/65">{photo.date}</p>
                    )}
                    {photo.note && (
                      <p className="mt-2 text-sm leading-relaxed text-ivory/65">{photo.note}</p>
                    )}
                  </figcaption>
                </figure>
              </motion.div>
            </AnimatePresence>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photograph"
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-secondary/70 text-gold backdrop-blur transition-colors hover:bg-gold/15 sm:right-5 sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {photos.length > 1 && (
            <div className="no-scrollbar flex shrink-0 items-center justify-start gap-2 overflow-x-auto px-4 pb-5 pt-3 sm:justify-center sm:px-8">
              {photos.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    directionRef.current = itemIndex > index ? 1 : -1;
                    onNavigate(itemIndex);
                  }}
                  aria-label={`View photograph ${itemIndex + 1}: ${item.caption || 'untitled'}`}
                  aria-current={itemIndex === index}
                  className={cn(
                    'relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border transition-all duration-300',
                    itemIndex === index
                      ? 'scale-105 border-gold opacity-100 shadow-[0_0_20px_-4px_rgba(214,180,119,0.6)]'
                      : 'border-white/15 opacity-50 hover:opacity-85'
                  )}
                >
                  <ArtImage src={item.url} alt="" className="h-full w-full" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
