import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Feather,
  Heart,
  KeyRound,
  LockKeyhole,
  Mail,
  Mic,
  RotateCcw,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import { Atmosphere, StarDust } from '../../components/Atmosphere';
import { ArtImage } from '../../components/ArtImage';
import { Dialog } from '../../components/Dialog';
import { Ornament } from '../../components/ui';
import { useContent } from '../../context/ContentContext';
import { cn, parseParagraphs } from '../../lib/utils';
import type { GiftItem, GiftType } from '../../types/content';
import { DolphinMark, PenguinMark, PressedFlower } from '../art';

const giftThemes: Record<GiftType, { icon: typeof Heart; label: string; box: string; ribbon: string; particle: string; glow: string }> = {
  poem: { icon: Feather, label: 'A poem', box: 'from-[#752246] via-[#551631] to-[#360D1F]', ribbon: 'bg-[#E5C78E]', particle: 'text-[#F4DFB8]', glow: 'rgba(217,155,177,0.35)' },
  letter: { icon: Mail, label: 'A handwritten letter', box: 'from-[#F8E7EC] via-[#ECC4D1] to-[#D99BB1]', ribbon: 'bg-[#8E2749]', particle: 'text-[#D99BB1]', glow: 'rgba(217,155,177,0.4)' },
  compliment: { icon: Heart, label: 'A compliment', box: 'from-[#EDB9C9] via-[#D99BB1] to-[#B26883]', ribbon: 'bg-[#FFF7F0]', particle: 'text-[#F4DCE5]', glow: 'rgba(244,220,229,0.4)' },
  photo: { icon: Camera, label: 'A photograph', box: 'from-[#F7E9D2] via-[#EBD3A9] to-[#D6B477]', ribbon: 'bg-[#6C1A38]', particle: 'text-[#D6B477]', glow: 'rgba(214,180,119,0.4)' },
  audio: { icon: Mic, label: 'A voice note', box: 'from-[#4A142C] via-[#31101F] to-[#1B0711]', ribbon: 'bg-[#E5C78E]', particle: 'text-[#F4DCE5]', glow: 'rgba(217,155,177,0.3)' },
  mystery: { icon: Sparkles, label: 'A mystery', box: 'from-[#F0D8AC] via-[#DCBA82] to-[#B68A4C]', ribbon: 'bg-[#430D25]', particle: 'text-[#F4DFB8]', glow: 'rgba(214,180,119,0.45)' },
  secret: { icon: KeyRound, label: 'A secret message', box: 'from-[#3E1024] via-[#260D1B] to-[#12050C]', ribbon: 'bg-[#D6B477]', particle: 'text-[#D6B477]', glow: 'rgba(214,180,119,0.3)' }
};

function GiftBoxVisual({ type, opened = false, small = false }: { type: GiftType; opened?: boolean; small?: boolean }) {
  const theme = giftThemes[type];
  const Icon = theme.icon;
  return (
    <div className={cn('relative flex items-center justify-center', small ? 'h-32 w-32' : 'h-56 w-56')} aria-hidden="true">
      <div className="absolute inset-0 rounded-full blur-2xl animate-glow-pulse" style={{ background: `radial-gradient(circle, ${theme.glow}, transparent 68%)` }} />
      <div className={cn('relative h-56 w-56 shrink-0', small && 'scale-[0.56]')}>
        <div className={cn('absolute bottom-2 left-1/2 h-28 w-[9.25rem] -translate-x-1/2 overflow-hidden rounded-[1.2rem] border border-white/20 bg-gradient-to-br shadow-[0_24px_45px_-20px_rgba(0,0,0,0.65)]', theme.box)}>
          <span className={cn('absolute left-1/2 top-0 h-full w-6 -translate-x-1/2', theme.ribbon)} />
          <span className={cn('absolute inset-x-0 top-1/2 h-6 -translate-y-1/2', theme.ribbon)} />
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/15 text-white/80 backdrop-blur-sm">
            <Icon className="h-4 w-4" />
          </span>
          <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
        </div>
        <motion.div className="absolute left-1/2 top-[4.15rem] -translate-x-1/2" animate={opened ? { y: -62, rotate: -24, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <div className={cn('relative h-9 w-[10.5rem] overflow-hidden rounded-xl border border-white/20 bg-gradient-to-br shadow-[0_12px_24px_-12px_rgba(0,0,0,0.55)]', theme.box)}>
            <span className={cn('absolute left-1/2 top-0 h-full w-6 -translate-x-1/2', theme.ribbon)} />
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
          </div>
          <div className="absolute -top-7 left-1/2 h-10 w-28 -translate-x-1/2">
            <span className={cn('absolute left-0 top-0 h-9 w-12 -rotate-[28deg] rounded-[60%_40%_55%_45%] border border-white/30 shadow-sm', theme.ribbon)} />
            <span className={cn('absolute right-0 top-0 h-9 w-12 rotate-[28deg] rounded-[40%_60%_45%_55%] border border-white/30 shadow-sm', theme.ribbon)} />
            <span className={cn('absolute left-1/2 top-3 h-5 w-5 -translate-x-1/2 rounded-full border border-white/40 shadow-sm', theme.ribbon)} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function GiftBurst({ type }: { type: GiftType }) {
  const reduce = useReducedMotion();
  const theme = giftThemes[type];
  if (reduce) return null;
  const pieces = Array.from({ length: 22 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 22 + (index % 3) * 0.2;
    const distance = 130 + (index % 5) * 28;
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance * 0.72, delay: (index % 6) * 0.035, size: 10 + (index % 4) * 4 };
  });
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden" aria-hidden="true">
      {pieces.map((piece, index) => (
        <motion.span key={index} className={cn('absolute font-display', theme.particle)} style={{ fontSize: piece.size }} initial={{ x: 0, y: 0, scale: 0, opacity: 0 }} animate={{ x: piece.x, y: piece.y, scale: [0, 1.15, 0.6], opacity: [0, 1, 0], rotate: index % 2 === 0 ? 160 : -160 }} transition={{ duration: 1.45, delay: piece.delay, ease: 'easeOut' }}>
          {index % 3 === 0 ? '✦' : index % 3 === 1 ? '✧' : '❀'}
        </motion.span>
      ))}
    </div>
  );
}

function GiftContent({ gift, onWrap, onClose }: { gift: GiftItem; onWrap: () => void; onClose: () => void }) {
  const { content } = useContent();
  const theme = giftThemes[gift.type];
  const Icon = theme.icon;
  const favouritePhoto = content.photos.find((photo) => photo.id === content.hero.photoId) ?? content.photos[0] ?? null;
  const voiceUrl = content.voice.audioUrl.trim();

  return (
    <div className="relative">
      <GiftBurst type={gift.type} />
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.93 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="relative z-10">
        {(gift.type === 'poem' || gift.type === 'letter') && (
          <article className={cn('relative overflow-hidden rounded-[1.7rem] border border-gold/35 shadow-card', gift.type === 'letter' && 'paper px-6 py-9 text-ink/85 sm:px-12 sm:py-11', gift.type === 'poem' && 'bg-[linear-gradient(160deg,#FFFBF5_0%,#FBEFE8_100%)] px-6 py-9 text-center text-primary sm:px-12 sm:py-11')}>
            {gift.type === 'poem' ? (
              <>
                <span aria-hidden="true" className="pointer-events-none absolute -right-3 -top-8 font-display text-[8rem] italic leading-none text-accent/20">“</span>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-white/60 text-[#8a5e2c]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <p className="eyebrow mt-4 text-primary/45">{theme.label}</p>
                <h2 id="diary-gift-title" className="mt-2 font-display text-[2rem] leading-tight text-primary sm:text-[2.4rem]">{gift.title}</h2>
                <Ornament className="mt-5" tone="rose" />
                <p className="mx-auto mt-6 max-w-lg whitespace-pre-line text-center font-display text-[1.22rem] italic leading-[1.75] text-ink/82 sm:text-[1.36rem]">{gift.content}</p>
                <p className="mt-7 font-script text-2xl text-primary/70">— for {content.people.herName}</p>
              </>
            ) : (
              <>
                <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 bg-gold/35" />
                <div className="flex items-center justify-between gap-4 border-b border-primary/10 pb-4">
                  <p className="eyebrow text-primary/45">{theme.label}</p>
                  <Heart className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <h2 id="diary-gift-title" className="mt-5 font-display text-[2rem] leading-tight text-primary sm:text-[2.4rem]">{gift.title}</h2>
                <p className="mt-5 whitespace-pre-wrap font-hand text-[1.5rem] font-medium leading-[1.5] text-ink/85 sm:text-[1.65rem]">{gift.content}</p>
              </>
            )}
          </article>
        )}

        {gift.type === 'compliment' && (
          <article className="relative overflow-hidden rounded-[1.7rem] border border-white/50 bg-gradient-to-br from-[#FBEAF0] via-[#F1CFDB] to-[#DDA7BA] px-6 py-11 text-center text-[#34101F] shadow-card sm:px-12 sm:py-14">
            <span aria-hidden="true" className="pointer-events-none absolute -left-8 -top-10 h-48 w-48 rounded-full bg-white/40 blur-2xl" />
            <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/60 bg-white/35"><Heart className="h-6 w-6" aria-hidden="true" /></span>
            <p className="eyebrow relative mt-5 text-[#34101F]/50">{theme.label}</p>
            <Ornament className="relative mt-4" tone="rose" />
            <p id="diary-gift-title" className="relative mx-auto mt-6 max-w-2xl text-balance font-display text-[2rem] leading-[1.3] sm:text-[2.5rem]">{gift.content}</p>
            <p className="relative mt-7 font-script text-[2rem] text-[#6C1A38]">and every word of it is true</p>
          </article>
        )}

        {gift.type === 'photo' && (
          <article className="relative overflow-hidden rounded-[1.7rem] border border-gold/35 bg-[linear-gradient(160deg,#FFFBF5_0%,#F7E8E3_100%)] px-5 py-8 text-center text-primary shadow-card sm:px-10 sm:py-10">
            <div className="relative mx-auto max-w-sm">
              <span aria-hidden="true" className="absolute -inset-2 rotate-2 rounded-[1.5rem] border border-gold/35" />
              <div className="relative rotate-[-1.5deg] rounded-[1.2rem] border border-gold/35 bg-[#1D0812] p-2 shadow-paper">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[0.9rem]">
                  <ArtImage src={favouritePhoto?.url || '/images/penguin-dolphin.jpg'} alt={favouritePhoto?.caption || 'A favourite artwork'} className="h-full w-full object-cover" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#16060E]/75 via-transparent to-transparent" />
                  <span className="absolute inset-x-4 bottom-4">
                    <span className="block font-script text-[1.9rem] leading-none text-gold">{content.people.herName}</span>
                    <span className="mt-1.5 block font-display text-sm italic text-ivory/80">{favouritePhoto?.caption || 'A favourite frame'}</span>
                  </span>
                </div>
              </div>
            </div>
            <p className="eyebrow mt-6 text-primary/45">{theme.label}</p>
            <h2 id="diary-gift-title" className="mt-2 font-display text-[1.9rem] leading-tight text-primary sm:text-[2.2rem]">{gift.title}</h2>
            <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-ink/65">{gift.content}</p>
          </article>
        )}

        {gift.type === 'audio' && (
          <article className="relative overflow-hidden rounded-[1.7rem] border border-gold/35 bg-[linear-gradient(160deg,#3B1024_0%,#240B18_100%)] px-6 py-9 text-center text-ivory shadow-card sm:px-12 sm:py-11">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold"><Mic className="h-6 w-6" aria-hidden="true" /></span>
            <p className="eyebrow mt-4 text-gold/75">{theme.label}</p>
            <h2 id="diary-gift-title" className="mt-2 font-display text-[2rem] leading-tight text-ivory sm:text-[2.4rem]">{gift.title}</h2>
            <Ornament className="mt-5" tone="gold" />
            {voiceUrl ? (
              <>
                <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-ivory/70">Press play whenever you are ready. Nothing starts until you choose to listen.</p>
                <audio controls preload="metadata" src={voiceUrl} className="mx-auto mt-6 w-full max-w-md rounded-full">Your browser does not support audio playback.</audio>
              </>
            ) : (
              <>
                <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-ivory/70">{gift.content}</p>
                <p className="mx-auto mt-4 max-w-md rounded-2xl border border-dashed border-gold/30 bg-white/[0.04] p-4 text-xs leading-relaxed text-ivory/50">{content.voice.placeholderNote}</p>
              </>
            )}
          </article>
        )}

        {(gift.type === 'mystery' || gift.type === 'secret') && (
          <article className="relative overflow-hidden rounded-[1.7rem] border border-gold/40 bg-[radial-gradient(circle_at_50%_0%,rgba(214,180,119,0.22),transparent_55%),linear-gradient(155deg,#3D1023_0%,#220A17_100%)] px-6 py-10 text-center text-ivory shadow-card sm:px-12 sm:py-12">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-gold/10 text-gold shadow-glow"><Icon className="h-6 w-6" aria-hidden="true" /></span>
            <p className="eyebrow mt-5 text-gold/75">{theme.label}</p>
            <h2 id="diary-gift-title" className="mt-2 font-display text-[2.2rem] leading-tight text-ivory sm:text-[2.7rem]">{gift.title}</h2>
            <Ornament className="mt-5" tone="gold" />
            <p className="mx-auto mt-6 max-w-xl whitespace-pre-line text-[1.06rem] leading-[1.85] text-ivory/80 sm:text-[1.14rem]">{gift.content}</p>
            <div className="mt-7">
              {gift.type === 'mystery' ? (
                <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold/80">
                  <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> It waits at the end of the diary
                </p>
              ) : (
                <Link to="/secret" className="btn-gold min-h-12 text-[10px]">
                  I think I found the door <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </article>
        )}

        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onWrap} className="btn-light min-h-11 border border-gold/30 px-5 text-[10px]">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Wrap it again
          </button>
          <button type="button" onClick={onClose} className="btn-light min-h-11 border border-gold/30 px-5 text-[10px]">Close this gift</button>
        </div>
      </motion.div>
    </div>
  );
}

export function GiftsChapter() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);
  const activeGift = selected !== null ? content.gifts[selected] : null;
  const closeGift = () => { setSelected(null); setOpened(false); };

  return (
    <div className="relative overflow-hidden text-ivory">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(217,155,177,0.2),transparent_34%),radial-gradient(circle_at_90%_16%,rgba(214,180,119,0.22),transparent_36%)]" />
      <section className="relative px-5 pb-8 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-gold/5 text-gold shadow-glow">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-gold/70">Chapter XIV · Little surprises hidden between the pages</p>
          <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.96] text-ivory sm:text-[4rem]">Gifts That Have No Price</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-gold sm:text-[2.4rem]">seven little boxes, seven surprises</p>
          <Ornament className="mt-5" tone="gold" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/62">
            No ribbon can hold these. No shop could sell them. Tap a box, watch it open, and take whatever is inside. You can wrap each one again as many times as you like.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {content.gifts.map((gift, index) => {
            const theme = giftThemes[gift.type];
            const Icon = theme.icon;
            return (
              <motion.button
                key={gift.id}
                type="button"
                initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduce ? 0.15 : 0.55, delay: reduce ? 0 : (index % 4) * 0.05 }}
                onClick={() => { setSelected(index); setOpened(false); }}
                aria-label={`${gift.title}. ${gift.teaser}. Open this gift.`}
                aria-haspopup="dialog"
                className="group relative flex h-full w-full flex-col items-center overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#FFF7F0] p-5 pb-7 text-center text-primary shadow-[0_24px_50px_-28px_rgba(0,0,0,0.8)] outline-none transition-all duration-500 hover:-translate-y-2 hover:border-gold/70 hover:shadow-card focus-visible:ring-2 focus-visible:ring-gold sm:p-6"
              >
                <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blush/50 blur-2xl transition-colors duration-500 group-hover:bg-accent/40" />
                <span className="relative flex w-full items-center justify-between gap-2">
                  <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-primary/40">Gift {String(index + 1).padStart(2, '0')}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 bg-white/60 text-[#8a5e2c]"><Icon className="h-3.5 w-3.5" aria-hidden="true" /></span>
                </span>
                <span className="relative -my-1 transition-transform duration-500 group-hover:scale-105"><GiftBoxVisual type={gift.type} small /></span>
                <span className="relative block">
                  <span className="block font-display text-[1.5rem] leading-[1.05] text-primary sm:text-[1.65rem]">{gift.title}</span>
                  <span className="mx-auto mt-2 block max-w-[15rem] text-[13px] leading-relaxed text-ink/60">{gift.teaser}</span>
                </span>
                <span className="relative mt-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/60 px-4 py-2 text-[9px] font-medium uppercase tracking-[0.2em] text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-gold">
                  Open this gift <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      <Dialog open={activeGift !== null} onClose={closeGift} labelledBy={opened ? 'diary-gift-title' : undefined} label={opened ? undefined : activeGift?.title} className="!max-w-3xl !border-gold/30 !bg-[#240A18] !p-0 !text-ivory">
        {activeGift && (
          <div className="relative min-h-[26rem] overflow-hidden px-5 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-12">
            <AnimatePresence mode="wait">
              {!opened ? (
                <motion.div key="closed" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: reduce ? 0.15 : 0.35 }} className="relative z-10 flex flex-col items-center text-center">
                  <p className="eyebrow text-gold/75">Gift {String((selected ?? 0) + 1).padStart(2, '0')} · still wrapped</p>
                  <h2 className="mt-3 text-balance font-display text-[2.1rem] leading-[1.02] text-ivory sm:text-[2.7rem]">{activeGift.title}</h2>
                  <p className="mt-2 font-script text-[1.7rem] leading-tight text-accent">{activeGift.teaser}</p>
                  <div className="mt-2"><GiftBoxVisual type={activeGift.type} /></div>
                  <button type="button" onClick={() => setOpened(true)} className="btn-gold mt-3">
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> Untie the ribbon
                  </button>
                </motion.div>
              ) : (
                <motion.div key="opened" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.12 : 0.3 }} className="relative">
                  <div className="relative z-10 mb-5 text-center">
                    <p className="eyebrow text-gold/75">Gift {String((selected ?? 0) + 1).padStart(2, '0')} · opened</p>
                    <p className="mt-1 font-script text-[1.8rem] leading-none text-accent">just for you</p>
                  </div>
                  <GiftContent gift={activeGift} onWrap={() => setOpened(false)} onClose={closeGift} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Dialog>
    </div>
  );
}

export function SecretChapter() {
  return (
    <div className="relative isolate overflow-hidden text-ivory">
      <Atmosphere variant="gold" density={1.1} />
      <StarDust />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-24 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,180,119,0.25),transparent_68%)] blur-2xl animate-glow-pulse" />
      <section className="relative px-5 py-20 text-center sm:px-8 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-gold/50 bg-secondary/70 text-gold shadow-glow">
            <LockKeyhole className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="eyebrow mt-7 text-gold/75">Chapter XV · The hidden room</p>
          <h1 className="mt-4 text-balance font-display text-[2.8rem] leading-[0.96] text-ivory sm:text-[4.2rem]">Only You Can Open This.</h1>
          <p className="mt-3 font-script text-[2rem] leading-tight text-gold sm:text-[2.5rem]">some things are meant for one person only</p>
          <Ornament className="mt-6" tone="gold" />
          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-ivory/65">
            At the edge of this diary there is a star that does not announce itself. Behind it waits a private room: a letter, a message, a hidden poem, a small surprise and any private photographs that were left there for you.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-[13.5px] leading-relaxed text-ivory/55">
            The door asks for a secret word — one that only you are meant to know. Whisper it softly, and it will open.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/secret" className="group relative inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full bg-gold px-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary shadow-[0_0_55px_-12px_rgba(214,180,119,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e8ca92]">
              <KeyRound className="h-4 w-4" aria-hidden="true" /> Walk to the hidden door <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="text-[10px] uppercase tracking-[0.2em] text-ivory/35">The door keeps its own secret</span>
          </div>
        </div>
      </section>
    </div>
  );
}

function FinalGiftBox({ opened }: { opened: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72" aria-hidden="true">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(214,180,119,0.45),rgba(217,155,177,0.16)_45%,transparent_70%)] blur-2xl animate-glow-pulse" />
      <div className="absolute inset-2 rounded-full border border-gold/20" />
      <div className="absolute inset-6 rounded-full border border-dashed border-gold/20 animate-slow-rotate" />
      <motion.span className="absolute left-1 top-8 text-gold" animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 18, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}><Star className="h-6 w-6" /></motion.span>
      <motion.span className="absolute bottom-8 right-0 text-accent" animate={reduce ? undefined : { y: [0, 9, 0], rotate: [0, -16, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}><Sparkles className="h-5 w-5" /></motion.span>
      <motion.div className="relative h-60 w-60 sm:h-64 sm:w-64" animate={opened ? { scale: 1.25, opacity: 0, rotate: 5 } : { scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: reduce ? 0.15 : 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <div className="absolute bottom-3 left-1/2 h-32 w-[10.5rem] -translate-x-1/2 overflow-hidden rounded-[1.4rem] border border-gold/50 bg-gradient-to-br from-[#8E2749] via-[#6C1A38] to-[#430D25] shadow-[0_30px_60px_-22px_rgba(0,0,0,0.85)]">
          <span className="absolute left-1/2 top-0 h-full w-7 -translate-x-1/2 bg-gradient-to-b from-[#F5E2BC] to-[#C7A063]" />
          <span className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 bg-gradient-to-r from-[#E5C78E] via-[#F5E2BC] to-[#C7A063]" />
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-secondary/80 text-gold shadow-glow"><Star className="h-5 w-5" /></span>
        </div>
        <div className="absolute left-1/2 top-[4.35rem] -translate-x-1/2">
          <div className="relative h-10 w-[12rem] overflow-hidden rounded-xl border border-gold/55 bg-gradient-to-br from-[#A2375B] via-[#7A2142] to-[#551631] shadow-[0_14px_28px_-12px_rgba(0,0,0,0.65)]">
            <span className="absolute left-1/2 top-0 h-full w-7 -translate-x-1/2 bg-gradient-to-b from-[#F5E2BC] to-[#C7A063]" />
          </div>
          <div className="absolute -top-9 left-1/2 h-12 w-32 -translate-x-1/2">
            <span className="absolute left-0 top-0 h-11 w-14 -rotate-[28deg] rounded-[60%_40%_55%_45%] border border-gold/50 bg-gradient-to-br from-[#E8C98F] to-[#B88A4B]" />
            <span className="absolute right-0 top-0 h-11 w-14 rotate-[28deg] rounded-[40%_60%_45%_55%] border border-gold/50 bg-gradient-to-bl from-[#E8C98F] to-[#B88A4B]" />
            <span className="absolute left-1/2 top-4 h-5 w-5 -translate-x-1/2 rounded-full border border-gold/60 bg-[#F5E2BC]" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function FinalChapter({ onCloseDiary }: { onCloseDiary: () => void }) {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const letterRef = useRef<HTMLElement>(null);
  const herName = content.people.herName;

  useEffect(() => {
    if (!opened) return;
    const timer = window.setTimeout(() => letterRef.current?.focus({ preventScroll: true }), reduce ? 100 : 900);
    return () => window.clearTimeout(timer);
  }, [opened, reduce]);

  const openingParagraphs = parseParagraphs(content.finalLetter.opening);
  const bodyParagraphs = parseParagraphs(content.finalLetter.body);
  const closingParagraphs = parseParagraphs(content.finalLetter.closing);

  return (
    <div className="relative isolate overflow-hidden bg-wine-ornament text-ivory">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[105svh] overflow-hidden" aria-hidden="true"><Atmosphere variant="night" density={opened ? 1.35 : 1.1} /></div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[105svh] bg-[radial-gradient(ellipse_at_50%_35%,rgba(217,155,177,0.15),transparent_55%),radial-gradient(ellipse_at_50%_100%,rgba(20,6,14,0.8),transparent_60%)]" />

      <AnimatePresence>
        {opened && !reduce && (
          <motion.div key="final-light" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]" style={{ background: 'radial-gradient(circle at 50% 42%, rgba(255,247,228,1) 0%, rgba(244,220,229,0.92) 22%, rgba(214,180,119,0.55) 42%, transparent 72%)' }} initial={{ opacity: 0, scale: 0.35 }} animate={{ opacity: [0, 0.95, 0.5, 0], scale: [0.35, 1.05, 1.7, 2.3] }} transition={{ duration: 1.7, times: [0, 0.22, 0.55, 1], ease: 'easeOut' }} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section key="sealed" initial={{ opacity: 0, y: reduce ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: reduce ? 1 : 1.04, filter: reduce ? 'none' : 'blur(10px)' }} transition={{ duration: reduce ? 0.15 : 0.65, ease: [0.22, 1, 0.36, 1] }} className="relative px-5 py-20 text-center sm:px-8 sm:py-24">
            <div className="mx-auto flex max-w-3xl flex-col items-center">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-gold/45 bg-gold/10 text-gold shadow-glow"><Sparkles className="h-6 w-6" aria-hidden="true" /></span>
              <p className="eyebrow mt-5 text-gold/75">Chapter XVI · The last page</p>
              <h1 className="mt-4 text-balance font-display text-[2.7rem] leading-[0.94] text-ivory sm:text-[4.2rem]">
                There’s something I saved{' '}
                <span className="mt-1 block font-script text-[1.2em] leading-[1.02] text-gold">especially for you.</span>
              </h1>
              <Ornament className="mt-6" tone="gold" />
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/68">
                It is not a thing that fits in a box, though I wrapped it like one anyway. When you are ready, open it slowly. It was written for this exact moment.
              </p>
              <button type="button" onClick={() => setOpened(true)} aria-label="Open the glowing gift box and reveal your birthday letter" className="mt-5 rounded-[2.5rem] outline-none transition-transform duration-500 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-8 focus-visible:ring-offset-secondary">
                <FinalGiftBox opened={false} />
              </button>
              <button type="button" onClick={() => setOpened(true)} className="group relative mt-2 inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-b from-[#F0D8A8] via-[#D6B477] to-[#B88D52] px-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary shadow-[0_0_60px_-12px_rgba(214,180,119,0.85)] transition-all duration-300 hover:-translate-y-0.5 sm:px-10 sm:text-xs">
                <Sparkles className="relative h-4 w-4" aria-hidden="true" /> Open your final surprise
              </button>
              <p className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ivory/40"><Heart className="h-3 w-3 text-accent" aria-hidden="true" /> Made to be opened when you feel ready</p>
            </div>
          </motion.section>
        ) : (
          <motion.section key="opened" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: reduce ? 0.05 : 0.45 }} className="relative px-4 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
            <div className="pointer-events-none absolute inset-x-0 top-24 h-[80%] opacity-70" aria-hidden="true"><StarDust /></div>
            <div className="relative mx-auto max-w-4xl">
              <div className="mb-7 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold shadow-glow"><Sparkles className="h-6 w-6" aria-hidden="true" /></span>
                <p className="eyebrow mt-4 text-gold/80">The box is open · the stars came out for you</p>
              </div>

              <motion.article ref={letterRef} tabIndex={-1} aria-labelledby="diary-final-letter-title" initial={{ opacity: 0, y: reduce ? 0 : 34, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduce ? 0.2 : 1, delay: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }} className="paper relative rounded-[2rem] border border-gold/35 px-5 py-9 text-ink/85 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)] outline-none sm:px-12 sm:py-14 lg:px-16">
                <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-32 -translate-x-1/2 -rotate-1 bg-gold/40 shadow-sm" />
                <span aria-hidden="true" className="pointer-events-none absolute right-7 top-7 hidden font-display text-7xl italic leading-none text-accent/25 sm:block">“</span>
                <header className="border-b border-primary/10 pb-6 text-center">
                  <p className="eyebrow text-primary/40">A birthday letter for {herName}</p>
                  <h2 id="diary-final-letter-title" className="mt-3 text-balance font-display text-[2.2rem] leading-[1.02] text-primary sm:text-[3rem]">{content.finalLetter.title}</h2>
                  <Ornament className="mt-5" tone="rose" />
                </header>

                <div className="mt-8">
                  {openingParagraphs.map((paragraph, index) => (
                    <p key={`open-${index}`} className={cn('font-hand text-[1.55rem] font-medium leading-[1.5] text-primary sm:text-[1.8rem]', index === 0 ? 'mb-4' : 'mb-7')}>{paragraph}</p>
                  ))}
                  <div className="space-y-5">
                    {bodyParagraphs.map((paragraph, index) => (
                      <p key={`body-${index}`} className={cn('font-display text-[1.12rem] leading-[1.88] text-ink/82 sm:text-[1.22rem]', index === 0 && 'first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[4.1rem] first-letter:font-medium first-letter:leading-[0.78] first-letter:text-primary')}>{paragraph}</p>
                    ))}
                  </div>
                  <div className="mt-9 space-y-5">
                    {closingParagraphs.map((paragraph, index) => {
                      const isFirst = index === 0;
                      const isLast = index === closingParagraphs.length - 1;
                      if (isFirst) {
                        return (
                          <div key={`closing-${index}`} className="rounded-[1.6rem] border border-gold/35 bg-[linear-gradient(160deg,rgba(244,220,229,0.55),rgba(255,247,240,0.6))] px-5 py-7 text-center sm:px-8">
                            <p className="text-balance font-display text-[2rem] leading-[1.08] text-primary sm:text-[2.7rem]">{paragraph}</p>
                          </div>
                        );
                      }
                      return (
                        <p key={`closing-${index}`} className={cn('text-center font-display text-ink/82', isLast ? 'pt-2 font-script text-[2.6rem] leading-tight text-primary sm:text-[3.2rem]' : 'text-[1.15rem] leading-[1.8] sm:text-[1.25rem]')}>{paragraph}</p>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-9 flex items-center justify-center gap-3" aria-hidden="true">
                  <span className="h-px w-14 bg-gold/40" /><Heart className="h-4 w-4 text-accent" /><span className="h-px w-14 bg-gold/40" />
                </div>
                <div className="mt-6 flex flex-col items-center gap-2 text-center">
                  <span className="flex items-center gap-3 text-[#8E2749]" aria-hidden="true">
                    <PenguinMark className="h-9 w-9" />
                    <DolphinMark className="h-7 w-11" />
                  </span>
                  <p className="font-script text-[1.7rem] leading-none text-primary/70">your penguin &amp; your dolphin</p>
                </div>
              </motion.article>

              <div className="relative mt-9 text-center">
                <p className="mx-auto max-w-lg font-script text-2xl leading-snug text-accent/85">“You are loved on January 16, and on every ordinary day in between.”</p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={() => { setOpened(false); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/35 bg-white/[0.04] px-5 text-[10px] uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold/10">
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Wrap it again
                  </button>
                  <button type="button" onClick={onCloseDiary} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary transition-colors hover:bg-[#e6c88f]">
                    Keep this page · return to the diary <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
