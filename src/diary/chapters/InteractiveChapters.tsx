import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Flower2, Gift, Heart, Mail, RefreshCw, RotateCcw, Sparkles, Star } from 'lucide-react';
import { Atmosphere } from '../../components/Atmosphere';
import { ArtImage } from '../../components/ArtImage';
import { Dialog } from '../../components/Dialog';
import { Ornament } from '../../components/ui';
import { useContent } from '../../context/ContentContext';
import { cn, parseParagraphs } from '../../lib/utils';
import type { GardenFlower, OpenWhenLetter } from '../../types/content';
import { DolphinMark, PenguinMark } from '../art';

const envelopeThemes = [
  { body: 'from-[#FFF9F3] via-[#F8E8E6] to-[#EFD4D9] text-primary border-gold/40', flap: 'from-[#F2D7DE] to-[#E6BFCB]', meta: 'text-primary/50', seal: 'from-[#7E2342] to-[#430D25] text-gold' },
  { body: 'from-[#5A1733] via-[#430D25] to-[#300D1E] text-ivory border-gold/35', flap: 'from-[#6A1E3C] to-[#430D25]', meta: 'text-gold/70', seal: 'from-[#E8CFA0] to-[#C49A58] text-secondary' },
  { body: 'from-[#F9E6EC] via-[#F0CAD7] to-[#E3B2C4] text-[#34101F] border-white/50', flap: 'from-[#E9BACA] to-[#D99BB1]', meta: 'text-[#34101F]/55', seal: 'from-[#F8ECEF] to-[#E7C990] text-[#430D25]' },
  { body: 'from-[#F7EAD4] via-[#EFD9B6] to-[#E2C391] text-secondary border-white/50', flap: 'from-[#E7CEA4] to-[#D6B477]', meta: 'text-secondary/60', seal: 'from-[#6C1A38] to-[#430D25] text-gold' }
];

function EnvelopeButton({ letter, index, onOpen }: { letter: OpenWhenLetter; index: number; onOpen: () => void }) {
  const theme = envelopeThemes[index % envelopeThemes.length];
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${letter.label} ${letter.subtitle}. Open this envelope.`}
      aria-haspopup="dialog"
      className={cn('group relative flex aspect-[1.48/1] w-full flex-col overflow-hidden rounded-[1.4rem] border bg-gradient-to-br p-5 text-left shadow-[0_22px_46px_-26px_rgba(67,13,37,0.65)] outline-none transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card focus-visible:ring-2 focus-visible:ring-gold sm:p-6', theme.body)}
    >
      <span aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 top-0 h-[58%] bg-gradient-to-br opacity-90 transition-transform duration-700 group-hover:-translate-y-1', theme.flap)} style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,transparent_48%,rgba(255,255,255,0.22)_50%,transparent_52%)] opacity-50" />
      <span className="relative flex items-center justify-between gap-3">
        <span className={cn('text-[9px] font-medium uppercase tracking-[0.22em]', theme.meta)}>Envelope {String(index + 1).padStart(2, '0')}</span>
        <Mail className="h-4 w-4 opacity-55" aria-hidden="true" />
      </span>
      <span className="relative mt-auto block pr-12">
        <span className="block font-display text-[1.5rem] leading-[1.05] sm:text-[1.8rem]">{letter.label}</span>
        <span className={cn('mt-1.5 block font-script text-[1.35rem] leading-tight', theme.meta)}>{letter.subtitle}</span>
      </span>
      <span className={cn('absolute bottom-5 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br shadow-[0_10px_25px_-8px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16', theme.seal)}>
        <Star className="h-5 w-5" aria-hidden="true" />
      </span>
    </button>
  );
}

function OpenedEnvelope({ letter, index, onReseal }: { letter: OpenWhenLetter; index: number; onReseal: () => void }) {
  const paragraphs = parseParagraphs(letter.body);
  return (
    <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="relative px-5 pb-8 pt-12 sm:px-10 sm:pb-10">
      <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 bg-gold/40" />
      <div className="text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-paper">
          <Star className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-4 text-primary/45">Envelope {String(index + 1).padStart(2, '0')} · opened with love</p>
        <h2 id="diary-open-when-title" className="mt-3 text-balance font-display text-[2.1rem] leading-[1.02] text-primary sm:text-[2.7rem]">{letter.label}</h2>
        <p className="mt-2 font-script text-[1.7rem] leading-tight text-accent">{letter.subtitle}</p>
        <Ornament className="mt-5" tone="rose" />
      </div>
      <div className="mt-7 space-y-5">
        {paragraphs.map((paragraph, pIndex) => (
          <p key={pIndex} className={cn('text-[1.05rem] leading-[1.86] text-ink/80 sm:text-[1.14rem]', pIndex === 0 && 'font-display text-[1.25rem] italic leading-[1.7] text-primary/85 sm:text-[1.35rem]')}>
            {paragraph}
          </p>
        ))}
      </div>
      <div className="mt-8 text-center">
        <p className="font-script text-[2rem] text-primary">With all my love</p>
        <button type="button" onClick={onReseal} className="btn-ghost mt-3 min-h-11 border border-primary/15 px-4">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Seal it again
        </button>
      </div>
    </motion.div>
  );
}

export function OpenWhenChapter() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);
  const active = selected !== null ? content.openWhen[selected] : null;
  const close = () => {
    setSelected(null);
    setOpened(false);
  };

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_84%_10%,rgba(217,155,177,0.35),transparent_36%),radial-gradient(circle_at_8%_82%,rgba(214,180,119,0.25),transparent_38%)]" />
      <section className="relative px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-white/55 text-[#8A3B59] shadow-paper">
            <Mail className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter VIII · Sealed envelopes tucked between the pages</p>
          <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.96] text-primary sm:text-[4rem]">Open When…</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A3B59] sm:text-[2.4rem]">twelve letters for the moments that need them</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            Pick the envelope that feels like today. Break the wax seal, stay as long as you need, and seal it again for another time.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {content.openWhen.map((letter, index) => (
            <EnvelopeButton key={letter.id} letter={letter} index={index} onOpen={() => { setSelected(index); setOpened(false); }} />
          ))}
        </div>
        {content.openWhen.length === 0 && (
          <p className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-primary/20 bg-white/45 p-10 text-center text-ink/55">No envelopes yet. They will appear here soon.</p>
        )}
      </section>

      <Dialog open={active !== null} onClose={close} labelledBy={opened ? 'diary-open-when-title' : undefined} label={opened ? undefined : active?.label} className="!max-w-2xl !bg-[#FBF3EC] !p-0">
        {active && selected !== null && (
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div key="sealed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="px-5 pb-9 pt-12 text-center sm:px-10 sm:pb-11 sm:pt-14">
                <p className="eyebrow text-primary/45">Envelope {String(selected + 1).padStart(2, '0')} of {String(content.openWhen.length).padStart(2, '0')}</p>
                <h2 className="mt-3 text-balance font-display text-[2.2rem] leading-[1.02] text-primary sm:text-[2.8rem]">{active.label}</h2>
                <p className="mt-2 font-script text-[1.7rem] text-accent">{active.subtitle}</p>
                <div className="relative mx-auto mt-8 max-w-md">
                  <motion.button
                    type="button"
                    onClick={() => setOpened(true)}
                    aria-label={`Break the wax seal and open the letter: ${active.label}`}
                    whileHover={reduce ? undefined : { y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    className="group relative block aspect-[1.5/1] w-full overflow-hidden rounded-[1.5rem] border border-gold/45 bg-gradient-to-br from-[#FFF9F3] via-[#F8E8E6] to-[#EFD4D9] text-left shadow-paper outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4"
                  >
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[58%] bg-gradient-to-br from-[#F2D7DE] to-[#E3BAC7] transition-transform duration-700 group-hover:-translate-y-1" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(145deg,transparent_48%,rgba(255,255,255,0.35)_50%,transparent_52%)]" />
                    <span className="absolute left-5 top-5 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.22em] text-primary/50"><Mail className="h-3.5 w-3.5" aria-hidden="true" /> For {content.people.herName}</span>
                    <motion.span
                      animate={reduce ? undefined : { boxShadow: ['0 0 0 0 rgba(214,180,119,0.5)', '0 0 0 14px rgba(214,180,119,0)', '0 0 0 0 rgba(214,180,119,0)'] }}
                      transition={{ duration: 2.4, repeat: Infinity }}
                      className="absolute bottom-5 right-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-paper transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110 sm:bottom-6 sm:right-6 sm:h-[4.5rem] sm:w-[4.5rem]"
                    >
                      <Star className="h-6 w-6" aria-hidden="true" />
                    </motion.span>
                  </motion.button>
                  <p className="mt-5 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-primary/55">
                    <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" /> Press the wax seal to open
                  </p>
                </div>
              </motion.div>
            ) : (
              <OpenedEnvelope key="opened" letter={active} index={selected} onReseal={() => setOpened(false)} />
            )}
          </AnimatePresence>
        )}
      </Dialog>
    </div>
  );
}

const GARDEN_PHOTOS = [
  '/images/flower-rose.jpg',
  '/images/flower-sunflower.jpg',
  '/images/flower-starflower.jpg',
  '/images/flower-peony.jpg',
  '/images/flower-wildflower.jpg',
  '/images/flower-lily.jpg',
  '/images/flower-orchid.jpg',
  '/images/flower-daisy.jpg',
  '/images/flower-tulip.jpg',
  '/images/flower-cherry-blossom.jpg',
  '/images/flower-hydrangea.jpg',
  '/images/flower-lavender.jpg',
  '/images/flower-babys-breath.jpg'
];

function flowerPhoto(flower: GardenFlower, index: number): string {
  const fromId = `/images/${flower.id.replace(/^flower-/, 'flower-')}.jpg`;
  if (flower.image && flower.image.trim()) return flower.image;
  if (flower.id === 'flower-little-joys') return '/images/flower-babys-breath.jpg';
  if (flower.id === 'flower-grace') return '/images/flower-tulip.jpg';
  if (flower.id === 'flower-gentleness') return '/images/flower-cherry-blossom.jpg';
  if (flower.id === 'flower-patience') return '/images/flower-hydrangea.jpg';
  if (flower.id === 'flower-calm') return '/images/flower-lavender.jpg';
  return GARDEN_PHOTOS[index % GARDEN_PHOTOS.length] || fromId;
}

export function GardenChapter() {
  const { content } = useContent();
  const [bloomed, setBloomed] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = content.garden.find((flower) => flower.id === selectedId) ?? null;
  const selectedIndex = selected ? content.garden.findIndex((flower) => flower.id === selected.id) : 0;

  const openFlower = (flower: GardenFlower) => {
    setSelectedId(flower.id);
    setBloomed((previous) => new Set(previous).add(flower.id));
  };
  const bloomAll = () => setBloomed(new Set(content.garden.map((flower) => flower.id)));

  return (
    <div className="relative overflow-hidden text-ivory">
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#130A10_0%,#24101C_46%,#35101F_100%)] px-4 pb-16 pt-16 text-ivory sm:px-8 sm:pb-20 sm:pt-20">
        <Atmosphere variant="garden" density={1.05} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(214,180,119,0.16),transparent_38%),radial-gradient(circle_at_50%_100%,rgba(8,3,8,0.72),transparent_52%)]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10 text-gold shadow-glow">
            <Flower2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-gold/70">Chapter IX · A botanical notebook in bloom</p>
          <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.96] text-ivory sm:text-[4rem]">The Garden of You</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-gold sm:text-[2.4rem]">every flower here is a truth about you</p>
          <Ornament className="mt-5" tone="gold" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/68">
            {content.garden.length} flowers grow in this little garden. Touch one, let it open, and read what it has been keeping for you.
          </p>
          <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] text-gold/65">
            <PenguinMark className="h-6 w-6" />
            <span>for my penguin &amp; my dolphin</span>
            <DolphinMark className="h-5 w-7" />
          </div>
          <button type="button" onClick={bloomAll} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/35 bg-white/[0.04] px-5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold/10">
            <Flower2 className="h-4 w-4" aria-hidden="true" /> Open every flower
          </button>
        </div>

        <div className="relative mx-auto mt-8 max-w-5xl">
          <div className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-5 px-1 py-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6 sm:px-4 sm:py-10 lg:grid-cols-4">
            {content.garden.map((flower, index) => {
              const isBloomed = bloomed.has(flower.id);
              return (
                <button
                  key={flower.id}
                  type="button"
                  onClick={() => openFlower(flower)}
                  aria-label={`${flower.virtue}: ${flower.name}. ${isBloomed ? 'Open the message again.' : 'Let this flower bloom.'}`}
                  aria-haspopup="dialog"
                  className="group relative flex flex-col overflow-hidden rounded-[1.4rem] border border-gold/25 bg-[#160810]/75 text-left shadow-[0_24px_55px_-28px_rgba(0,0,0,0.95)] outline-none transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_32px_65px_-28px_rgba(0,0,0,1)] focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="relative block aspect-[4/5] w-full overflow-hidden bg-[#1A0A12]">
                    <ArtImage
                      src={flowerPhoto(flower, index)}
                      alt={`${flower.name} — a photograph of a real flower`}
                      sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 46vw"
                      className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,4,8,0.06)_0%,transparent_34%,rgba(12,4,9,0.9)_100%)]" />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[1rem] border border-white/10" />
                    <span className="absolute inset-x-3.5 bottom-4 block sm:inset-x-4">
                      <span className="block text-[8px] font-medium uppercase tracking-[0.24em] text-gold/90 sm:text-[9px]">{flower.virtue}</span>
                      <span className="mt-1 block font-script text-[1.45rem] leading-[1.04] text-ivory sm:text-[1.65rem]">{flower.name}</span>
                    </span>
                  </span>
                  <span className="flex items-center justify-center gap-1.5 px-3 py-3 text-[8.5px] font-medium uppercase tracking-[0.18em] text-gold/80 transition-colors group-hover:text-gold sm:text-[9px]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> {isBloomed ? 'Open the message again' : 'Tap to open'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <Dialog open={selected !== null} onClose={() => setSelectedId(null)} labelledBy="diary-flower-title" className="!max-w-2xl !border-gold/30 !bg-[#FCF5EE] !p-0">
        {selected && (
          <div className="relative overflow-hidden">
            <div className="relative h-56 w-full overflow-hidden bg-[#160810] sm:h-72">
              <ArtImage
                src={flowerPhoto(selected, selectedIndex)}
                alt={`${selected.name} — a photograph of a real flower`}
                eager
                sizes="(min-width: 640px) 640px, 92vw"
                className="h-full w-full object-cover"
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,4,8,0.12)_0%,transparent_36%,rgba(12,4,10,0.9)_100%)]" />
              <div className="absolute inset-x-6 bottom-5 text-center">
                <p className="text-[10px] uppercase tracking-[0.26em] text-gold/90">{selected.virtue}</p>
                <h2 id="diary-flower-title" className="mt-1.5 font-display text-[2.3rem] leading-none text-ivory sm:text-[2.9rem]">{selected.name}</h2>
                <Ornament className="mt-3" tone="gold" />
              </div>
            </div>
            <div className="px-6 py-8 sm:px-10 sm:py-9">
              <p className="text-center font-display text-[1.22rem] leading-[1.85] text-ink/80 sm:text-[1.34rem]">{selected.message}</p>
              <div className="mt-7 text-center">
                <button type="button" onClick={() => setSelectedId(null)} className="btn-primary">
                  <Flower2 className="h-4 w-4 text-gold" aria-hidden="true" /> Back to the garden
                </button>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ReasonsChapter() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const reasons = content.reasons;
  const categories = useMemo(() => ['All', ...Array.from(new Set(reasons.map((reason) => reason.category)))], [reasons]);
  const [filter, setFilter] = useState('All');
  const poolRef = useRef<number[]>([]);
  const lastRef = useRef<number | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [drawCount, setDrawCount] = useState(0);
  const [remaining, setRemaining] = useState(reasons.length);

  const drawReason = () => {
    if (reasons.length === 0) return;
    if (poolRef.current.length === 0) {
      poolRef.current = shuffled(reasons.map((_, index) => index).filter((index) => index !== lastRef.current));
    }
    const next = poolRef.current.pop();
    if (next === undefined) return;
    lastRef.current = next;
    setCurrent(next);
    setRemaining(poolRef.current.length);
    setDrawCount((count) => count + 1);
  };

  const activeReason = current !== null ? reasons[current] : null;
  const filtered = filter === 'All' ? reasons : reasons.filter((reason) => reason.category === filter);

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_8%,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_90%_16%,rgba(214,180,119,0.4),transparent_38%)]" />
      <section className="relative px-5 pb-8 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#b98e4f]/60 bg-white/45 text-[#8A5E2C] shadow-paper">
            <Star className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter X · A collection of small handwritten notes</p>
          <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.96] text-primary sm:text-[4rem]">A Thousand Little Reasons</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A5E2C] sm:text-[2.4rem]">why you are impossible to forget</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            {reasons.length} original reasons across {categories.length - 1} corners of who you are. Every reason appears once before any repeats.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-10 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/45 bg-[radial-gradient(circle_at_14%_10%,rgba(217,155,177,0.25),transparent_45%),radial-gradient(circle_at_90%_95%,rgba(214,180,119,0.22),transparent_45%),linear-gradient(150deg,#3F1024_0%,#260D1B_100%)] px-5 py-9 text-center text-ivory shadow-[0_35px_90px_-35px_rgba(67,13,37,0.9)] sm:px-12 sm:py-12">
            <span aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[1.5rem] border border-gold/15" />
            <AnimatePresence mode="wait">
              {activeReason ? (
                <motion.div key={`${drawCount}-${current}`} data-reason={activeReason.id} initial={{ opacity: 0, y: reduce ? 0 : 18, rotateX: reduce ? 0 : -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }} className="relative">
                  <p className="eyebrow text-gold/80">Reason {String(current! + 1).padStart(2, '0')} · {activeReason.category}</p>
                  <p className="mx-auto mt-5 max-w-2xl text-balance font-display text-[1.75rem] leading-[1.25] text-ivory sm:text-[2.3rem]">{activeReason.text}</p>
                  <Ornament className="mt-6" tone="gold" />
                  <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-ivory/45">
                    {drawCount} drawn · {remaining === 0 ? 'round complete — the next press begins again' : `${remaining} still waiting this round`}
                  </p>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative">
                  <Gift className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
                  <p className="mt-4 font-display text-[2rem] leading-tight text-ivory sm:text-[2.5rem]">There are so many reasons.</p>
                  <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ivory/60">Press the button below and let one find you. Then press it again. And again.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-6 text-center">
            <button type="button" onClick={drawReason} disabled={reasons.length === 0} className="group relative inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-b from-[#3F1024] to-[#220A16] px-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold shadow-[0_18px_40px_-18px_rgba(67,13,37,0.8)] transition-all duration-300 hover:-translate-y-0.5 sm:px-10 sm:text-xs">
              {drawCount > 0 ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              Give me a reason
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-primary/45" aria-live="polite">
              {activeReason ? `Now showing: ${activeReason.category}.` : 'Waiting for your first press.'}
            </p>
          </div>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((category) => {
              const active = filter === category;
              return (
                <button key={category} type="button" onClick={() => setFilter(category)} aria-pressed={active} className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.17em] transition-all', active ? 'border-primary bg-primary text-gold shadow-paper' : 'border-primary/15 bg-white/55 text-primary/65 hover:border-primary/40 hover:text-primary')}>
                  {category}
                </button>
              );
            })}
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {filtered.map((reason) => {
              const originalIndex = reasons.findIndex((item) => item.id === reason.id);
              return (
                <article key={reason.id} className="flex items-start gap-4 rounded-2xl border border-[#b98e4f]/25 bg-[#FFFBF5] p-5 shadow-[0_16px_36px_-24px_rgba(67,13,37,0.55)] sm:p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-white/70 font-display text-base italic text-[#8A5E2C]">{String(originalIndex + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="eyebrow text-primary/40">{reason.category}</p>
                    <p className="mt-1.5 font-display text-[1.3rem] leading-snug text-primary">{reason.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
