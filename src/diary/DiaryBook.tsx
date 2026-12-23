import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefAttributes
} from 'react';
import HTMLFlipBook from 'react-pageflip';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Feather,
  Flower2,
  Gift,
  Heart,
  KeyRound,
  Library,
  LockKeyhole,
  Mail,
  Mic,
  Moon,
  Sparkles,
  Star
} from 'lucide-react';
import { Atmosphere } from '../components/Atmosphere';
import { ArtImage } from '../components/ArtImage';
import { MusicControl } from '../components/MusicControl';
import { Ornament } from '../components/ui';
import { useContent } from '../context/ContentContext';
import { cn } from '../lib/utils';
import {
  CHAPTER_COUNT,
  DIARY_CHAPTERS,
  LAST_BOOK_PAGE,
  TOTAL_BOOK_PAGES,
  chapterIndexFromPage,
  type ChapterTheme,
  type DiaryChapter
} from './chapters';
import { CrescentMoon, PressedFlower } from './art';

const FlipBook = HTMLFlipBook as unknown as React.ForwardRefExoticComponent<
  Record<string, unknown> & RefAttributes<{ pageFlip: () => FlipBookApi }>
>;

export interface FlipBookApi {
  flipNext: (corner?: 'top' | 'bottom') => void;
  flipPrev: (corner?: 'top' | 'bottom') => void;
  turnToPage: (page: number) => void;
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
  getOrientation: () => 'portrait' | 'landscape';
  update: () => void;
}

export const chapterBackgrounds: Record<ChapterTheme, string> = {
  prologue: 'bg-[radial-gradient(circle_at_50%_25%,#5A1733_0%,#260D1B_62%,#16060F_100%)] text-ivory',
  birthday: 'bg-[radial-gradient(circle_at_78%_12%,rgba(214,180,119,0.38),transparent_42%),linear-gradient(155deg,#FFF9F3_0%,#F9E6E5_55%,#EDC9D3_100%)] text-primary',
  mother: 'bg-[radial-gradient(circle_at_18%_12%,rgba(217,155,177,0.28),transparent_40%),linear-gradient(160deg,#FBF3E7_0%,#F3E3D0_60%,#EAD2C1_100%)] text-primary',
  universe: 'bg-[radial-gradient(circle_at_50%_38%,#5C1A39_0%,#2A0C1C_58%,#15050E_100%)] text-ivory',
  library: 'bg-[radial-gradient(circle_at_20%_15%,rgba(214,180,119,0.3),transparent_42%),linear-gradient(150deg,#F7EBD8_0%,#EAD8BC_60%,#D9BFA0_100%)] text-primary',
  if: 'bg-[radial-gradient(circle_at_80%_15%,rgba(255,255,255,0.55),transparent_42%),linear-gradient(155deg,#FBEBF0_0%,#EFCBD8_55%,#DDA9BE_100%)] text-[#35101F]',
  sky: 'bg-[radial-gradient(circle_at_72%_22%,rgba(214,180,119,0.2),transparent_38%),linear-gradient(160deg,#1C0D23_0%,#150A1C_55%,#240D20_100%)] text-ivory',
  envelopes: 'bg-[radial-gradient(circle_at_80%_80%,rgba(217,155,177,0.28),transparent_45%),linear-gradient(160deg,#FBF2E9_0%,#F2DED2_62%,#E4C4C5_100%)] text-primary',
  garden: 'bg-[radial-gradient(circle_at_30%_20%,rgba(214,180,119,0.2),transparent_42%),linear-gradient(165deg,#1A1A18_0%,#261019_55%,#3A1022_100%)] text-ivory',
  reasons: 'bg-[radial-gradient(circle_at_16%_12%,rgba(255,255,255,0.5),transparent_38%),linear-gradient(155deg,#F8EBD2_0%,#EAD3AB_58%,#D8B985_100%)] text-secondary',
  beauty: 'bg-[radial-gradient(circle_at_75%_22%,rgba(255,255,255,0.55),transparent_42%),linear-gradient(155deg,#FCEFF3_0%,#F0CDD9_56%,#D99BB1_100%)] text-[#34101F]',
  memories: 'bg-[radial-gradient(circle_at_15%_8%,rgba(217,155,177,0.26),transparent_40%),linear-gradient(155deg,#FCF4EC_0%,#F3E0DA_60%,#E8C9CE_100%)] text-primary',
  voice: 'bg-[radial-gradient(circle_at_50%_28%,#5A1733_0%,#2A0C1B_62%,#15050E_100%)] text-ivory',
  gifts: 'bg-[radial-gradient(circle_at_50%_28%,#69203F_0%,#35101F_58%,#1C0712_100%)] text-ivory',
  secret: 'bg-[radial-gradient(circle_at_50%_25%,#3D1A2B_0%,#1D0B15_56%,#0F0409_100%)] text-ivory',
  final: 'bg-[radial-gradient(circle_at_50%_28%,#7B2648_0%,#3C1024_52%,#190711_100%)] text-ivory'
};

const chapterIcons: Record<ChapterTheme, typeof Star> = {
  prologue: Sparkles,
  birthday: Heart,
  mother: Flower2,
  universe: Sparkles,
  library: Library,
  if: Feather,
  sky: Moon,
  envelopes: Mail,
  garden: Flower2,
  reasons: Star,
  beauty: Heart,
  memories: BookOpen,
  voice: Mic,
  gifts: Gift,
  secret: KeyRound,
  final: Sparkles
};

function PageMotif({ theme, chapterIndex }: { theme: ChapterTheme; chapterIndex: number }) {
  const { content } = useContent();
  const heroPhoto = content.photos.find((photo) => photo.id === content.hero.photoId) ?? content.photos[0];

  if (theme === 'mother') {
    return (
      <div className="relative mx-auto h-36 w-36 sm:h-44 sm:w-44">
        <div aria-hidden="true" className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.45),transparent_68%)] blur-xl" />
        <PressedFlower className="relative h-full w-full -rotate-6 drop-shadow-[0_8px_16px_rgba(67,13,37,0.25)]" />
      </div>
    );
  }
  if (theme === 'sky') {
    return <CrescentMoon className="mx-auto h-36 w-36 sm:h-44 sm:w-44" />;
  }
  if (theme === 'universe' || theme === 'beauty') {
    return (
      <div className="relative mx-auto w-[8.6rem] sm:w-[10.5rem]">
        <div aria-hidden="true" className="absolute -inset-3 rounded-[45%] border border-gold/45" />
        <div aria-hidden="true" className="absolute -inset-5 rounded-[48%] border border-dashed border-gold/25" />
        <div className="relative aspect-[3/4] overflow-hidden rounded-[42%_42%_12%_12%/30%_30%_8%_8%] border-2 border-gold/70 bg-[#1D0812] shadow-[0_22px_45px_-18px_rgba(0,0,0,0.7)]">
          <ArtImage
            src={heroPhoto?.url || '/images/penguin-dolphin.jpg'}
            alt={heroPhoto?.caption || 'A little penguin and a dolphin together'}
            className="h-full w-full object-cover"
            sizes="200px"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#16060E]/50 via-transparent to-transparent" />
        </div>
        <Sparkles aria-hidden="true" className="absolute -left-5 top-4 h-4 w-4 text-gold" />
        <Heart aria-hidden="true" className="absolute -right-4 bottom-6 h-4 w-4 text-accent" />
      </div>
    );
  }
  if (theme === 'garden') {
    return (
      <div className="relative mx-auto flex h-36 w-44 items-end justify-center sm:h-44">
        <div aria-hidden="true" className="absolute bottom-2 h-20 w-44 rounded-[50%] bg-[radial-gradient(ellipse,rgba(214,180,119,0.28),transparent_68%)] blur-md" />
        {[0, 1, 2].map((index) => (
          <div key={index} className={cn('relative -mx-3 h-32 w-24 sm:h-40 sm:w-28', index === 1 ? 'z-10 -translate-y-2' : index === 0 ? 'rotate-[-8deg]' : 'rotate-[8deg]')}>
            <GardenMini color={index === 1 ? '#D99BB1' : index === 0 ? '#F4DCE5' : '#D6B477'} index={index} />
          </div>
        ))}
      </div>
    );
  }
  if (theme === 'prologue' || theme === 'secret' || theme === 'final') {
    return (
      <div className="relative mx-auto flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border border-gold/25" />
        <span aria-hidden="true" className="absolute inset-5 rounded-full border border-dashed border-gold/25 animate-slow-rotate" />
        <span aria-hidden="true" className="absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(214,180,119,0.28),transparent_70%)] blur-md" />
        {theme === 'secret' ? (
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-secondary/75 text-gold shadow-glow">
            <LockKeyhole className="h-6 w-6" aria-hidden="true" />
          </span>
        ) : theme === 'final' ? (
          <span className="relative flex h-20 w-20 rotate-45 items-center justify-center rounded-[1.4rem] border border-gold/60 bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-[0_0_45px_-8px_rgba(214,180,119,0.8)]">
            <Heart className="-rotate-45 h-7 w-7" aria-hidden="true" />
          </span>
        ) : (
          <svg viewBox="0 0 120 120" className="relative h-28 w-28 text-gold" fill="none" aria-hidden="true">
            <path d="M60 14c3 22 12 31 34 34-22 3-31 12-34 34-3-22-12-31-34-34 22-3 31-12 34-34Z" fill="currentColor" />
            <path d="M92 74c1.6 10 4.4 12.8 14.4 14.4C96.4 90 93.6 92.8 92 102.8 90.4 92.8 87.6 90 77.6 88.4 87.6 86.8 90.4 84 92 74Z" fill="currentColor" opacity="0.75" />
            <circle cx="28" cy="86" r="2.4" fill="currentColor" />
            <circle cx="96" cy="34" r="1.8" fill="currentColor" />
          </svg>
        )}
      </div>
    );
  }
  if (theme === 'envelopes') {
    return (
      <div className="relative mx-auto h-32 w-48 sm:h-36">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="absolute left-1/2 top-1/2 h-24 w-36 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-gold/50 bg-gradient-to-br from-[#FFF9F3] to-[#EFD4D9] shadow-[0_14px_28px_-14px_rgba(67,13,37,0.55)]"
            style={{ transform: `translate(-50%, -50%) rotate(${(index - 1) * 11}deg) translateY(${index === 1 ? -8 : 4}px)` }}
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[58%] bg-gradient-to-br from-[#F2D7DE] to-[#E3BAC7]" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
            {index === 1 && <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold"><Star className="h-3.5 w-3.5" /></span>}
          </div>
        ))}
      </div>
    );
  }
  if (theme === 'reasons') {
    return (
      <div className="relative mx-auto h-36 w-40 sm:h-40">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="absolute left-1/2 top-1/2 flex h-20 w-28 items-center justify-center rounded-sm border border-[#b98e4f]/40 bg-[#FFF9F0] shadow-[0_10px_20px_-12px_rgba(67,13,37,0.55)]"
            style={{ transform: `translate(-50%, -50%) rotate(${(index - 1.5) * 8}deg) translate(${(index - 1.5) * 9}px, ${(index % 2) * 8 - 4}px)` }}
          >
            <span className="font-display text-3xl italic text-gold">{String(60 - index).padStart(2, '0')}</span>
          </div>
        ))}
        <Heart aria-hidden="true" className="absolute -right-1 -top-1 h-5 w-5 text-accent" />
      </div>
    );
  }
  if (theme === 'if') {
    return (
      <div className="relative mx-auto h-36 w-44">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="absolute left-1/2 top-1/2 flex h-28 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border border-white/70 bg-gradient-to-br from-[#FFF7F2] via-[#F3D6E0] to-[#DDA9BE] text-primary shadow-[0_14px_28px_-14px_rgba(67,13,37,0.55)]"
            style={{ transform: `translate(-50%, -50%) rotate(${(index - 1) * 16}deg) translateX(${(index - 1) * 26}px)` }}
          >
            {index === 1 ? <Star className="h-5 w-5 text-gold" aria-hidden="true" /> : index === 0 ? <Flower2 className="h-5 w-5 text-accent" aria-hidden="true" /> : <Moon className="h-5 w-5 text-gold" aria-hidden="true" />}
            <span className="mt-2 font-script text-xl leading-none">{index === 0 ? 'rose' : index === 1 ? 'you' : 'moon'}</span>
          </div>
        ))}
      </div>
    );
  }
  if (theme === 'memories') {
    return (
      <div className="relative mx-auto h-36 w-44 sm:h-40">
        <div className="absolute left-5 top-3 h-32 w-28 rotate-[-9deg] rounded-sm border border-white/70 bg-[#FFFDF9] p-2 pb-5 shadow-[0_16px_30px_-16px_rgba(67,13,37,0.55)]">
          <div className="h-20 w-full bg-gradient-to-br from-[#F1D5DD] to-[#C87E99]" />
          <div className="mt-2 h-px w-16 bg-primary/20" />
        </div>
        <div className="absolute right-3 top-1 h-32 w-28 rotate-[8deg] rounded-sm border border-white/70 bg-[#FFFDF9] p-2 pb-5 shadow-[0_16px_30px_-16px_rgba(67,13,37,0.55)]">
          <div className="h-20 w-full bg-gradient-to-br from-[#4B1730] to-[#D6B477]" />
          <div className="mx-auto mt-2 h-px w-14 bg-primary/20" />
        </div>
        <span aria-hidden="true" className="absolute -top-1 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-gold/50" />
      </div>
    );
  }
  if (theme === 'voice') {
    return (
      <div className="relative mx-auto flex h-36 w-48 items-center justify-center">
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.25),transparent_68%)] blur-lg" />
        <div className="relative flex h-24 items-center gap-1.5 rounded-3xl border border-gold/30 bg-white/[0.05] px-5">
          {[14, 28, 44, 24, 58, 80, 46, 66, 32, 48, 22, 38, 16].map((height, index) => (
            <span key={index} className="w-1.5 rounded-full bg-gradient-to-t from-gold to-accent" style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
    );
  }
  if (theme === 'gifts') {
    return (
      <div className="relative mx-auto flex h-36 w-40 items-center justify-center">
        <span aria-hidden="true" className="absolute inset-3 rounded-full bg-[radial-gradient(circle,rgba(214,180,119,0.32),transparent_68%)] blur-lg" />
        <div className="relative h-24 w-28 rounded-xl border border-gold/50 bg-gradient-to-br from-[#8E2749] to-[#430D25] shadow-[0_18px_36px_-16px_rgba(0,0,0,0.7)]">
          <span aria-hidden="true" className="absolute left-1/2 top-0 h-full w-5 -translate-x-1/2 bg-gradient-to-b from-[#F5E2BC] to-[#C7A063]" />
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 bg-gradient-to-r from-[#E5C78E] via-[#F5E2BC] to-[#C7A063]" />
        </div>
        <span aria-hidden="true" className="absolute left-1/2 top-[3.1rem] h-5 w-[7.3rem] -translate-x-1/2 rounded-md border border-gold/60 bg-gradient-to-br from-[#A2375B] to-[#551631]" />
        <span aria-hidden="true" className="absolute left-1/2 top-[2.2rem] h-7 w-14 -translate-x-1/2 rounded-[60%_40%_55%_45%] border border-gold/50 bg-gradient-to-br from-[#E8C98F] to-[#B88A4B]" />
        <Sparkles aria-hidden="true" className="absolute right-2 top-3 h-5 w-5 text-gold" />
      </div>
    );
  }
  // library
  return (
    <div className="relative mx-auto flex h-36 w-44 items-end justify-center gap-1.5 pb-2 sm:h-40">
      <span aria-hidden="true" className="absolute bottom-0 h-2 w-44 rounded-full bg-primary/20" />
      {[
        { h: 'h-24', c: 'from-[#6C1A38] to-[#430D25]', t: 'Poems' },
        { h: 'h-28', c: 'from-[#D99BB1] to-[#B26883]', t: 'Letters' },
        { h: 'h-32', c: 'from-[#D6B477] to-[#A77B3E]', t: 'Reasons' },
        { h: 'h-26', c: 'from-[#F4DCE5] to-[#D9A6B9]', t: 'Words' },
        { h: 'h-24', c: 'from-[#5B1733] to-[#2A0B1A]', t: 'You' }
      ].map((book, index) => (
        <div
          key={book.t}
          className={cn('relative flex w-7 items-start justify-center rounded-t-sm border border-white/25 bg-gradient-to-b pb-2 shadow-[0_10px_18px_-10px_rgba(67,13,37,0.6)] sm:w-8', book.h, book.c)}
          style={{ height: index === 2 ? '8.5rem' : index === 1 ? '7.4rem' : index === 3 ? '6.8rem' : '6.2rem' }}
        >
          <span className="mt-3 whitespace-nowrap text-[8px] font-medium uppercase tracking-[0.18em] text-white/80 [writing-mode:vertical-rl]">{book.t}</span>
        </div>
      ))}
      <span aria-hidden="true" className="absolute right-1 top-0 h-5 w-5 rotate-12 rounded-sm bg-gold/70 shadow-sm" />
      <span aria-hidden="true" className="absolute left-2 top-5 h-4 w-4 -rotate-12 rounded-sm bg-accent/70 shadow-sm" />
    </div>
  );
}

function GardenMini({ color, index }: { color: string; index: number }) {
  return (
    <svg viewBox="0 0 120 160" className="h-full w-full overflow-visible" aria-hidden="true">
      <path d="M60 156C58 122 64 96 60 64" stroke="#C7A46B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M60 126c-16-3-26-12-29-26 16 1 26 10 29 26ZM61 112c15-3 24-11 27-24-15 1-24 9-27 24Z" fill="#8E7A5C" />
      <g transform="translate(60 64)">
        {Array.from({ length: index === 1 ? 8 : 6 }).map((_, petalIndex) => (
          <ellipse key={petalIndex} cx="0" cy="-34" rx="11" ry={index === 1 ? 27 : 24} fill={color} opacity={petalIndex % 2 === 0 ? 0.96 : 0.82} transform={`rotate(${(360 / (index === 1 ? 8 : 6)) * petalIndex})`} stroke="#FFF7F0" strokeOpacity="0.35" strokeWidth="0.8" />
        ))}
        <circle r="15" fill="#D6B477" />
        <circle r="8" fill="#F5E2BC" opacity="0.85" />
        <circle r="3" fill="#430D25" opacity="0.7" />
      </g>
    </svg>
  );
}

interface LeafProps {
  index: number;
  className?: string;
  children: ReactNode;
  side?: 'left' | 'right' | 'single';
}

const DiaryLeaf = forwardRef<HTMLDivElement, LeafProps>(function DiaryLeaf({ index, className, children, side = 'single' }, ref) {
  return (
    <div
      ref={ref}
      data-density={index === 0 || index === LAST_BOOK_PAGE ? 'hard' : 'soft'}
      className={cn('diary-leaf', side === 'left' && 'diary-leaf-left', side === 'right' && 'diary-leaf-right', className)}
    >
      <div className="diary-page-grain" aria-hidden="true" />
      {children}
    </div>
  );
});

function CoverPage({ title, name, subtitle }: { title: string; name: string; subtitle: string }) {
  return (
    <div className="diary-cover-page relative flex h-full flex-col items-center justify-center overflow-hidden px-7 text-center text-ivory">
      <div aria-hidden="true" className="diary-cover-page-sheen" />
      <div aria-hidden="true" className="absolute inset-3 rounded-[3px_12px_12px_3px] border border-gold/55" />
      <div aria-hidden="true" className="absolute inset-[1.1rem] rounded-[2px_8px_8px_2px] border border-gold/25" />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-4 bg-black/25 shadow-[2px_0_6px_rgba(0,0,0,0.45)]" />
      <div aria-hidden="true" className="absolute -inset-16 bg-[radial-gradient(circle_at_50%_42%,rgba(214,180,119,0.2),transparent_58%)]" />

      <div className="relative">
        <Sparkles className="mx-auto h-5 w-5 text-gold" aria-hidden="true" />
        <p className="mt-4 text-[8px] font-medium uppercase tracking-[0.34em] text-gold/75">A diary for</p>
        <div aria-hidden="true" className="relative mx-auto mt-5 flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-gold/50" />
          <span className="absolute inset-[6px] rounded-full border border-dashed border-gold/30" />
          <Star className="h-6 w-6 text-gold" />
        </div>
        <p className="mt-6 font-display text-[1.85rem] font-semibold uppercase leading-[1.04] tracking-[0.15em]">
          <span className="gold-foil block">A Universe</span>
          <span className="gold-foil mt-1 block text-[0.62em] tracking-[0.3em]">Named</span>
          <span className="gold-foil mt-1 block font-script text-[1.75em] normal-case leading-[0.95] tracking-normal">{name}</span>
        </p>
        <Ornament className="mt-5" tone="gold" />
        <p className="mx-auto mt-5 max-w-[15rem] font-display text-[1.02rem] italic leading-snug text-[#f6dfca]/80">“{subtitle}”</p>
        <p className="mt-8 text-[8px] uppercase tracking-[0.3em] text-gold/55">{title}</p>
      </div>
      <span aria-hidden="true" className="absolute right-5 top-0 h-24 w-4 bg-gradient-to-b from-[#D6B477] via-[#F0D8A8] to-[#B88D52] shadow-[0_4px_10px_rgba(0,0,0,0.35)] [clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]" />
    </div>
  );
}

function ChapterLeftPage({ chapter, index }: { chapter: DiaryChapter; index: number }) {
  const Icon = chapterIcons[chapter.theme];
  return (
    <div className={cn('diary-page-inner', chapterBackgrounds[chapter.theme])}>
      <div aria-hidden="true" className="diary-page-border" />
      <div className="relative flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.26em] opacity-65">
        <span>Chapter {chapter.roman}</span>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </div>

      <div className="relative mt-3 flex flex-1 flex-col items-center justify-center text-center">
        <div className="mb-2 sm:mb-3">
          <PageMotif theme={chapter.theme} chapterIndex={index} />
        </div>
        <p className="text-[9px] font-medium uppercase tracking-[0.3em] opacity-55">Chapter {String(chapter.number).padStart(2, '0')}</p>
        <h2 className="diary-page-title mt-2 max-w-[19rem] text-balance">{chapter.pageTitle}</h2>
        <p className="mt-2 font-script text-[1.55rem] leading-[1.05] opacity-80 sm:text-[1.7rem]">{chapter.script}</p>
        <Ornament className="mt-3 opacity-80" tone={chapter.theme === 'sky' || chapter.theme === 'universe' || chapter.theme === 'garden' || chapter.theme === 'voice' || chapter.theme === 'gifts' || chapter.theme === 'secret' || chapter.theme === 'final' || chapter.theme === 'prologue' ? 'gold' : 'rose'} />
        <p className="mt-3 max-w-[19rem] text-[0.83rem] leading-[1.6] opacity-75 sm:text-[0.9rem]">{chapter.lead}</p>
      </div>

      <p className="relative text-center text-[8px] uppercase tracking-[0.28em] opacity-45">A Universe Named Yumna</p>
    </div>
  );
}

function ChapterRightPage({
  chapter,
  index,
  explored,
  unlocked,
  lockedFinal,
  onOpen
}: {
  chapter: DiaryChapter;
  index: number;
  explored: boolean;
  unlocked: boolean;
  lockedFinal: boolean;
  onOpen: () => void;
}) {
  const { content } = useContent();
  const Icon = chapterIcons[chapter.theme];
  return (
    <div className="diary-page-inner bg-[#FFF9F2] text-primary">
      <div aria-hidden="true" className="diary-page-border" />
      <div className="relative flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.26em] text-primary/45">
        <span>{chapter.pageTitle}</span>
        <Icon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      </div>

      <div className="relative mt-4 flex flex-1 flex-col justify-center">
        <p className="eyebrow text-accent">In this chapter</p>
        <h3 className="mt-2 font-display text-[1.6rem] leading-[1.06] text-primary sm:text-[1.85rem]">
          {chapter.number === 2
            ? 'Happy birthday, beautiful.'
            : chapter.number === 3
              ? 'A thank-you, pressed between flowers.'
              : chapter.number === 5
                ? 'Every spine holds a piece of you.'
                : chapter.number === 7
                  ? 'The sky kept a record.'
                  : chapter.number === 11
                    ? 'A favourite view, kept in gold.'
                    : chapter.number === 16
                      ? 'One last page, saved for you.'
                      : 'A little door in the page.'}
        </h3>
        <Ornament className="mt-3 !justify-start" tone="rose" />
        <ul className="mt-4 space-y-2.5">
          {chapter.notes.map((note, noteIndex) => (
            <li key={noteIndex} className="flex items-start gap-2.5 text-[0.8rem] leading-[1.6] text-ink/70 sm:text-[0.86rem]">
              <span aria-hidden="true" className="mt-[0.42rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
              <span>{note}</span>
            </li>
          ))}
        </ul>

        {lockedFinal ? (
          <div className="mt-5 rounded-2xl border border-dashed border-gold/60 bg-gold/10 px-4 py-3 text-center">
            <p className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-primary/70">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              Still sealed
            </p>
            <p className="mt-1.5 text-[0.78rem] leading-relaxed text-ink/60">Open each earlier chapter first. The last surprise will wait for you.</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpen}
            className="group mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-gold/70 bg-gradient-to-b from-[#F3DDB4] via-[#E2C38E] to-[#C9A469] px-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary shadow-[0_12px_28px_-14px_rgba(67,13,37,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-14px_rgba(67,13,37,0.7)]"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {explored ? 'Read it again' : chapter.openLabel}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        )}
        {explored && !lockedFinal && (
          <p className="mt-2 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-accent">✓ Opened with love</p>
        )}
        {lockedFinal && (
          <p className="mt-2 text-center text-[9px] font-medium uppercase tracking-[0.18em] text-primary/45">
            {content.people.herName}’s final surprise
          </p>
        )}
      </div>

      <div className="relative flex items-center justify-between text-[8px] uppercase tracking-[0.24em] text-primary/40">
        <span>{chapter.roman}</span>
        <span>{String(chapter.number * 2).padStart(2, '0')}</span>
      </div>
    </div>
  );
}

function ClosingLeaf({ onCloseDiary, onRestart }: { onCloseDiary: () => void; onRestart: () => void }) {
  const { content } = useContent();
  return (
    <div className="diary-page-inner bg-[radial-gradient(circle_at_50%_25%,#68203F_0%,#330F21_58%,#190711_100%)] text-ivory">
      <div aria-hidden="true" className="diary-page-border !border-gold/25" />
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
        <p className="mt-4 text-[9px] font-medium uppercase tracking-[0.3em] text-gold/70">The last page · for now</p>
        <h2 className="mt-3 max-w-[17rem] text-balance font-display text-[2.1rem] leading-[0.98] text-ivory sm:text-[2.45rem]">
          You are so loved, <span className="font-script text-gold">{content.people.herName}</span>.
        </h2>
        <Ornament className="mt-5" tone="gold" />
        <p className="mt-5 max-w-[18rem] font-display text-[1rem] italic leading-[1.65] text-ivory/72">
          Not only on January 16. Not only when the candles are lit. Today, tomorrow, and on every ordinary day in between.
        </p>
        <p className="mt-4 max-w-[17rem] text-[0.76rem] leading-relaxed text-ivory/50">
          This diary will keep your place. You can come back to any chapter whenever you need it.
        </p>
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <button type="button" onClick={onCloseDiary} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/55 bg-gold/10 px-5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold/20">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Close the diary
          </button>
          <button type="button" onClick={onRestart} className="inline-flex min-h-10 items-center rounded-full px-4 text-[9px] font-medium uppercase tracking-[0.2em] text-ivory/50 transition-colors hover:text-gold">
            Back to chapter one
          </button>
        </div>
      </div>
      <p className="relative text-center text-[8px] uppercase tracking-[0.26em] text-ivory/35">Made with love, under a January sky</p>
    </div>
  );
}

export interface DiaryBookProps {
  startChapter: number;
  explored: ReadonlySet<number>;
  jumpRequest: { chapter: number; nonce: number; animate?: boolean } | null;
  notice: string | null;
  onOpenChapter: (index: number) => void;
  onPageChanged: (page: number) => void;
  onCloseDiary: () => void;
  onRestart: () => void;
  onBlocked: (message: string) => void;
}

export function DiaryBook({
  startChapter,
  explored,
  jumpRequest,
  notice,
  onOpenChapter,
  onPageChanged,
  onCloseDiary,
  onRestart,
  onBlocked
}: DiaryBookProps) {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const bookRef = useRef<{ pageFlip: () => FlipBookApi }>(null);
  const syncTimers = useRef<number[]>([]);
  const [page, setPage] = useState(() => 1 + startChapter * 2);
  const [flipping, setFlipping] = useState(false);
  const [ready, setReady] = useState(false);
  const pageRef = useRef(page);
  pageRef.current = page;

  const chapterAt = chapterIndexFromPage(page);
  const displayChapter = chapterAt ?? (page === 0 ? 0 : CHAPTER_COUNT - 1);
  const allPreviousExplored = useMemo(() => {
    for (let i = 0; i < CHAPTER_COUNT - 1; i += 1) if (!explored.has(i)) return false;
    return true;
  }, [explored]);

  const goNext = useCallback(() => {
    const current = pageRef.current;
    if (flipping) return;
    if (current >= TOTAL_BOOK_PAGES - 1) return;
    if (current === 0) {
      const api = bookRef.current?.pageFlip();
      if (api) {
        setFlipping(true);
        api.flipNext('bottom');
      }
      return;
    }
    const api = bookRef.current?.pageFlip();
    if (!api) return;
    const chapter = chapterIndexFromPage(current);
    // A chapter owns two leaves: a left page (odd) and a right page (even).
    // In portrait a flip from the left leaf shows the chapter's own right leaf,
    // so that one move stays open. In landscape both leaves form one spread, so
    // any forward flip leaves the chapter and needs it to have been opened.
    const leavingChapter =
      chapter !== null && (api.getOrientation() === 'landscape' || current % 2 === 0);
    if (leavingChapter && !explored.has(chapter)) {
      if (chapter === CHAPTER_COUNT - 1 && !allPreviousExplored) {
        onBlocked('The last chapter stays sealed until every earlier chapter has been opened.');
      } else {
        onBlocked('Open this chapter first, then turn the page.');
      }
      return;
    }
    setFlipping(true);
    api.flipNext('bottom');
  }, [allPreviousExplored, explored, flipping, onBlocked]);

  const goPrev = useCallback(() => {
    if (flipping || pageRef.current <= 0) return;
    const api = bookRef.current?.pageFlip();
    if (!api) return;
    setFlipping(true);
    api.flipPrev('bottom');
  }, [flipping]);

  useEffect(
    () => () => {
      syncTimers.current.forEach((timer) => window.clearTimeout(timer));
      syncTimers.current = [];
    },
    []
  );

  // Arrow keys turn pages when no chapter overlay or dialog is open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.closest('input, textarea, select, [contenteditable="true"]') || target.closest('[role="dialog"]'))) return;
      if (document.querySelector('.diary-overlay')) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  // Keep the book in sync when the parent asks to jump to a specific chapter
  // (for example after closing the final overlay or continuing from a chapter).
  const jumpNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (!jumpRequest || !ready) return;
    if (jumpNonceRef.current === jumpRequest.nonce) return;
    jumpNonceRef.current = jumpRequest.nonce;
    const target = 1 + jumpRequest.chapter * 2;
    const api = bookRef.current?.pageFlip();
    if (!api) return;
    if (jumpRequest.animate) {
      // Let StPageFlip curl the page forward to the next chapter.
      setFlipping(true);
      api.flipNext('bottom');
    } else if (api.getCurrentPageIndex() !== target) {
      setFlipping(true);
      api.turnToPage(target);
    }
  }, [jumpRequest, ready]);

  const handleFlip = useCallback(
    (event: { data: number }) => {
      const nextPage = event.data;
      setPage(nextPage);
      setFlipping(false);
      onPageChanged(nextPage);
    },
    [onPageChanged]
  );

  const leaves: ReactNode[] = [];
  leaves.push(
    <DiaryLeaf key="cover" index={0} className="!p-0">
      <CoverPage title={content.meta.siteName} name={content.people.herName} subtitle="A little universe written just for you." />
    </DiaryLeaf>
  );

  DIARY_CHAPTERS.forEach((chapter, index) => {
    const unlocked = index === 0 || explored.has(index - 1);
    const lockedFinal = index === CHAPTER_COUNT - 1 && !allPreviousExplored;
    const chapterNumber = index;
    // On desktop, odd pages sit on the left and even pages on the right.
    leaves.push(
      <DiaryLeaf key={`${chapter.id}-left`} index={1 + index * 2} side="left">
        <ChapterLeftPage chapter={chapter} index={index} />
      </DiaryLeaf>
    );
    leaves.push(
      <DiaryLeaf key={`${chapter.id}-right`} index={2 + index * 2} side="right">
        <ChapterRightPage
          chapter={chapter}
          index={index}
          explored={explored.has(chapterNumber)}
          unlocked={unlocked}
          lockedFinal={lockedFinal}
          onOpen={() => onOpenChapter(index)}
        />
      </DiaryLeaf>
    );
  });

  leaves.push(
    <DiaryLeaf key="closing" index={LAST_BOOK_PAGE} side="right" className="!p-0">
      <ClosingLeaf onCloseDiary={onCloseDiary} onRestart={onRestart} />
    </DiaryLeaf>
  );

  const atStart = page <= 0;
  const atEnd = page >= TOTAL_BOOK_PAGES - 1;
  const chapter = chapterAt !== null ? DIARY_CHAPTERS[chapterAt] : null;
  const progressLabel = page === 0 ? 'Front cover' : atEnd ? 'Closing page' : `Chapter ${String(displayChapter + 1).padStart(2, '0')} of ${CHAPTER_COUNT}`;

  return (
    <div className="diary-stage relative flex min-h-[100svh] flex-col overflow-hidden bg-wine-ornament text-ivory">
      <Atmosphere variant="night" density={0.7} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(120,36,70,0.28),transparent_56%),linear-gradient(180deg,rgba(20,6,14,0.45)_0%,transparent_22%,transparent_76%,rgba(16,5,11,0.72)_100%)]" />

      <header className="relative z-30 flex items-center justify-between gap-3 px-4 pb-1 pt-3 sm:px-7 sm:pt-4">
        <button
          type="button"
          onClick={onCloseDiary}
          aria-label="Close the diary"
          className="group inline-flex min-h-11 items-center gap-2 rounded-full pr-3 text-[9px] font-medium uppercase tracking-[0.22em] text-ivory/60 transition-colors hover:text-gold sm:text-[10px]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-white/[0.03] transition-colors group-hover:border-gold/60">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Close the diary</span>
        </button>

        <p className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-center lg:block">
          <span className="block font-display text-[1.05rem] uppercase tracking-[0.26em] text-gold/75">{content.people.herName}</span>
          <span className="mt-0.5 block text-[8px] uppercase tracking-[0.3em] text-ivory/35">An interactive diary</span>
        </p>

        <div className="flex items-center gap-1 rounded-full border border-gold/20 bg-secondary/55 pr-1 backdrop-blur-sm">
          <MusicControl />
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 pb-3 pt-1 sm:px-5">
        <div className="diary-book-shell relative w-full max-w-[1080px]" aria-label="A Universe Named Yumna — interactive diary">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(214,180,119,0.2),rgba(217,155,177,0.08)_45%,transparent_70%)] blur-2xl" />
          <FlipBook
            ref={bookRef}
            className="diary-flipbook"
            style={{}}
            startPage={1 + startChapter * 2}
            size="stretch"
            width={480}
            height={660}
            minWidth={280}
            maxWidth={520}
            minHeight={420}
            maxHeight={720}
            drawShadow
            flippingTime={reduce ? 120 : 820}
            usePortrait
            startZIndex={0}
            autoSize
            maxShadowOpacity={0.5}
            showCover
            mobileScrollSupport={false}
            clickEventForward={false}
            useMouseEvents
            swipeDistance={28}
            showPageCorners={!reduce}
            disableFlipByClick
            onFlip={handleFlip}
            onInit={() => {
              setReady(true);
              // Ask StPageFlip to re-measure after the stage has its final size.
              // An immediate mount (for example with reduced motion) can otherwise
              // keep the minimum 420px page height while the wrapper is already larger.
              syncTimers.current.forEach((timer) => window.clearTimeout(timer));
              syncTimers.current = [120, 450].map((delay) =>
                window.setTimeout(() => window.dispatchEvent(new Event('resize')), delay)
              );
            }}
            onChangeOrientation={() => setFlipping(false)}
          >
            {leaves}
          </FlipBook>
        </div>

        <div className="diary-controls relative z-20 mt-2 flex w-full max-w-[1080px] flex-col items-center gap-2 sm:mt-3">
          <div className="flex w-full items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              disabled={atStart || flipping}
              className="diary-turn-btn group disabled:pointer-events-none disabled:opacity-25"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
              <span className="hidden sm:inline">Turn back</span>
              <span className="sm:hidden">Back</span>
            </button>

            <div className="text-center" aria-live="polite">
              <p className="font-display text-[0.95rem] italic leading-none text-gold sm:text-[1.05rem]">{progressLabel}</p>
              <p className="mt-1.5 text-[8px] uppercase tracking-[0.24em] text-ivory/40 sm:text-[9px]">
                {chapter ? chapter.pageTitle : page === 0 ? 'Open your diary' : 'With all my love'}
              </p>
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={atEnd || flipping}
              className="diary-turn-btn group disabled:pointer-events-none disabled:opacity-25"
            >
              <span>Turn the page</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
          <p className="hidden items-center gap-2 text-[8px] uppercase tracking-[0.22em] text-ivory/30 sm:flex">
            <ChevronLeft className="h-3 w-3" aria-hidden="true" />
            Drag a page, swipe, or use the arrow keys
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </p>
          <div className="pointer-events-none absolute bottom-[4.6rem] left-1/2 z-30 w-[min(92vw,30rem)] -translate-x-1/2 sm:bottom-[5.2rem]" aria-live="polite">
            <AnimatePresence>
              {notice && (
                <motion.p
                  key={notice}
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-full border border-gold/45 bg-secondary/95 px-5 py-2.5 text-center text-[11px] leading-snug text-gold shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur"
                >
                  {notice}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {page === 0 && (
          <motion.button
            type="button"
            onClick={goNext}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-gold/70 bg-gold px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary shadow-[0_0_40px_-10px_rgba(214,180,119,0.9)]"
          >
            Open your diary
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
