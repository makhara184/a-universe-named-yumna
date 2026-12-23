import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { MusicControl } from '../components/MusicControl';
import { cn } from '../lib/utils';
import type { DiaryChapter } from './chapters';

interface ChapterOverlayProps {
  chapter: DiaryChapter;
  onClose: () => void;
  onTurnPage?: () => void;
  canTurnNext?: boolean;
  children: ReactNode;
}

const overlayTone: Record<string, string> = {
  prologue: 'bg-[#190711] text-ivory',
  birthday: 'bg-[#FFF5EF] text-primary',
  mother: 'bg-[#F6EBDD] text-primary',
  universe: 'bg-[#1C0813] text-ivory',
  library: 'bg-[#F1E3CC] text-primary',
  if: 'bg-[#F8E6EC] text-primary',
  sky: 'bg-[#130816] text-ivory',
  envelopes: 'bg-[#F5E7DC] text-primary',
  garden: 'bg-[#1B0B14] text-ivory',
  reasons: 'bg-[#F4E6CC] text-primary',
  beauty: 'bg-[#F8E7EC] text-primary',
  memories: 'bg-[#F8EDE5] text-primary',
  voice: 'bg-[#180710] text-ivory',
  gifts: 'bg-[#1D0813] text-ivory',
  secret: 'bg-[#0F0509] text-ivory',
  final: 'bg-[#16060E] text-ivory'
};

export function ChapterOverlay({ chapter, onClose, onTurnPage, canTurnNext = false, children }: ChapterOverlayProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const appRoot = document.getElementById('root');
    const wasInert = appRoot?.inert ?? false;
    document.body.style.overflow = 'hidden';
    if (appRoot) appRoot.inert = true;
    const timer = window.setTimeout(() => rootRef.current?.focus({ preventScroll: true }), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Nested dialogs (readers, viewers, gift boxes) are separate portals and
        // handle their own Escape. Check the DOM, not only the event target: focus
        // can still be outside the new dialog during its opening frames.
        const anotherDialogOpen = Array.from(
          document.querySelectorAll('[role="dialog"][aria-modal="true"]')
        ).some((node) => node !== rootRef.current);
        if (anotherDialogOpen) return;
        if (event.defaultPrevented) return;
        closeRef.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      if (appRoot) appRoot.inert = wasInert;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return createPortal(
    <AnimatePresence>
      <motion.div
        key={chapter.id}
        ref={rootRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Chapter ${chapter.number}: ${chapter.title}`}
        tabIndex={-1}
        initial={{ opacity: 0, y: reduce ? 0 : 22 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : 16 }}
        transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn('diary-overlay fixed inset-0 z-[75] overflow-y-auto overflow-x-hidden outline-none', overlayTone[chapter.theme])}
      >
        <header className="sticky top-0 z-30 border-b border-current/10 bg-[#1B0712]/95 text-ivory backdrop-blur-xl">
          <div className="mx-auto flex min-h-[58px] w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={undefined}
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-gold/35 bg-gold/5 px-3.5 text-[9px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold/15 sm:px-4 sm:text-[10px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Return to the diary</span>
                <span className="sm:hidden">Diary</span>
              </button>
              <div className="hidden min-w-0 border-l border-gold/20 pl-3 md:block">
                <p className="text-[8px] font-medium uppercase tracking-[0.26em] text-gold/60">Chapter {chapter.roman}</p>
                <p className="truncate font-display text-[1.05rem] leading-tight text-ivory/90">{chapter.title}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-gold/20 bg-white/[0.04] pr-1">
              <MusicControl />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chapter and return to the diary"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ivory/65 transition-colors hover:text-gold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <div className="relative">
          {children}

          <footer className="border-t border-current/10 px-5 py-9 sm:px-8 sm:py-11">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
              <p className="text-[9px] font-medium uppercase tracking-[0.26em] opacity-50">
                End of chapter {chapter.roman}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-current/20 bg-white/10 px-5 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors hover:border-current/40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Return to the diary
                </button>
                {onTurnPage && canTurnNext && (
                  <button
                    type="button"
                    onClick={onTurnPage}
                    className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-gold/60 bg-gradient-to-b from-[#F0D8A8] via-[#D6B477] to-[#B88D52] px-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary shadow-[0_12px_30px_-14px_rgba(0,0,0,0.7)] transition-all hover:-translate-y-0.5"
                  >
                    Turn the page
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              {onTurnPage && !canTurnNext && (
                <p className="max-w-sm text-xs leading-relaxed opacity-50">
                  Return to the diary and open any chapter still waiting there. The next page will open when it is ready.
                </p>
              )}
            </div>
          </footer>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
