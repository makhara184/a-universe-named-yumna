import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Compass, Moon } from 'lucide-react';
import { ArtImage } from '../../components/ArtImage';
import { Ornament } from '../../components/ui';
import { assetUrl, cn } from '../../lib/utils';
import { DolphinMark, StarDots } from '../art';

type SkyKey = 'all' | 'moon' | 'orion' | 'taurus' | 'canis';

const skyGroups: Array<{
  key: SkyKey;
  label: string;
  title: string;
  image: string;
  alt: string;
  caption: string;
  note: string;
}> = [
  {
    key: 'all',
    label: 'The whole sky',
    title: 'A January night, far from the city lights',
    image: '/images/opening-sky.jpg',
    alt: 'A real photograph of the Milky Way stretching across a dark night sky',
    caption: 'The winter Milky Way, photographed far from city lights.',
    note: 'On a clear January night the Milky Way arches overhead, a soft river of light made of stars too distant to count. This is the kind of sky that was above the world on the day you arrived.'
  },
  {
    key: 'moon',
    label: 'The Moon',
    title: 'A waxing crescent',
    image: '/images/sky-moon.jpg',
    alt: 'A real photograph of a waxing crescent Moon, lit on its right side',
    caption: 'A waxing crescent, slim and bright, growing toward First Quarter.',
    note: 'On 16 January 2005 the Moon was a waxing crescent, a little over six days into its cycle. Its lit edge faced right, and it was growing fuller each evening as it moved toward First Quarter.'
  },
  {
    key: 'orion',
    label: 'Orion',
    title: 'The hunter, with his shining belt',
    image: '/images/sky-orion.jpg',
    alt: 'A real photograph of the constellation Orion and its bright stars in the night sky',
    caption: 'Orion: three belt stars in a short row, with Betelgeuse and Rigel on opposite corners.',
    note: 'Orion is one of the easiest constellations to find on a January evening. Look for three stars in a straight, close-set row — the belt. Above and to the left burns Betelgeuse, a warm orange star; below and to the right shines Rigel, cold and blue-white.'
  },
  {
    key: 'taurus',
    label: 'Taurus',
    title: 'The bull, with a golden eye',
    image: '/images/sky-taurus.jpg',
    alt: 'A real photograph of the star fields of Taurus and the Pleiades cluster',
    caption: 'Taurus holds Aldebaran, the bright golden eye of the bull, and the star cluster we call the Pleiades.',
    note: 'Taurus sits above and to the right of Orion for Northern Hemisphere watchers. Its brightest star is Aldebaran, the glowing eye of the bull, near the V-shaped Hyades cluster. Further along the bull’s shoulder, the Seven Sisters of the Pleiades shine together like a tiny mist of stars.'
  },
  {
    key: 'canis',
    label: 'Canis Major',
    title: 'The great dog, and its brightest star',
    image: '/images/sky-canis-major.jpg',
    alt: 'A real photograph of the night sky containing Canis Major and its bright star Sirius',
    caption: 'Canis Major carries Sirius, the brightest star in the whole night sky.',
    note: 'Canis Major appears below and to the left of Orion. Its brightest star, Sirius, is the most brilliant star in our night sky. On a still January evening it seems to sparkle, as if the dark had saved its brightest point for you.'
  }
];

export function SkyChapter() {
  const [selected, setSelected] = useState<SkyKey>('moon');
  const reduce = useReducedMotion();
  const activeGroup = useMemo(() => skyGroups.find((group) => group.key === selected) ?? skyGroups[0], [selected]);

  return (
    <div className="relative overflow-hidden bg-[#0B0714] text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_4%,rgba(214,180,119,0.16),transparent_30%),radial-gradient(circle_at_4%_46%,rgba(57,27,86,0.42),transparent_40%),linear-gradient(180deg,#080B1E_0%,#120A1C_45%,#170A16_100%)]"
      />

      {/* Hero: real Moon photograph, static */}
      <section className="relative px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-5xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-gold/5 text-gold shadow-glow">
            <Moon className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-gold/70">Chapter VII · A page from an astronomy journal</p>
          <h1 className="mx-auto mt-4 max-w-4xl text-balance font-display text-[2.5rem] leading-[0.97] text-ivory sm:text-[3.8rem]">
            The Sky That Witnessed Your Arrival
          </h1>
          <p className="mt-3 font-script text-[2rem] leading-tight text-gold sm:text-[2.5rem]">16 January 2005 · 6:00 AM</p>
          <Ornament className="mt-5" tone="gold" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/65">
            Before the world was awake, the sky was already keeping a record. This is what it held on the morning you arrived — the Moon, the stars, and a whole quiet universe waiting to meet you.
          </p>
        </div>
      </section>

      {/* Moon plate + journal notes */}
      <section className="relative px-4 pb-10 sm:px-8">
        <div className="mx-auto grid max-w-5xl items-stretch gap-5 lg:grid-cols-[0.98fr_1.02fr]">
          <motion.figure
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduce ? 0.15 : 0.75 }}
            className="relative flex flex-col overflow-hidden rounded-[1.8rem] border border-gold/30 bg-[#0A0716] shadow-[0_35px_80px_-38px_rgba(0,0,0,0.9)]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <ArtImage
                src="/images/sky-moon.jpg"
                alt="A real photograph of a waxing crescent Moon against a deep blue evening sky"
                eager
                sizes="(min-width: 1024px) 480px, 92vw"
                className="h-full w-full object-cover"
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(8,5,16,0.78)_100%)]" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.35rem] border border-white/10" />
              <figcaption className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
                <span className="text-[9px] font-medium uppercase tracking-[0.24em] text-gold/85">Plate I · The Moon on your morning</span>
                <StarDots className="h-5 w-14 text-gold/75" />
              </figcaption>
            </div>
            <div className="relative px-6 pb-7 pt-5 text-center sm:px-8">
              <h2 className="font-display text-[2rem] leading-none text-ivory sm:text-[2.4rem]">A waxing crescent</h2>
              <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-ivory/60">
                A slim crescent of light, a little over six days old, growing toward First Quarter. Its bright edge faced right, and it had not yet reached half full.
              </p>
            </div>
          </motion.figure>

          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduce ? 0.15 : 0.75, delay: reduce ? 0 : 0.1 }}
            className="relative flex flex-col overflow-hidden rounded-[1.8rem] border border-gold/25 bg-[linear-gradient(160deg,rgba(255,247,240,0.07),rgba(255,247,240,0.02))] p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center gap-3 border-b border-gold/20 pb-4">
              <BookOpen className="h-4 w-4 text-gold" aria-hidden="true" />
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold/80">Astronomer’s notes · 16 January 2005</p>
            </div>
            <dl className="mt-5 flex flex-1 flex-col divide-y divide-white/10">
              {[
                ['Phase', 'Waxing crescent — between New Moon and First Quarter'],
                ['Illumination', 'Roughly 41–47% of the disc, depending on the hour and the place'],
                ['Lunar age', 'About six and a half days since New Moon'],
                ['New Moon', '10 January 2005 at 12:03 UTC'],
                ['First Quarter', '17 January 2005 — the very next day'],
                ['At your birth hour', 'The sky was slowly brightening toward a January dawn, the crescent still keeping its quiet watch']
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
                  <dt className="text-[9px] font-medium uppercase tracking-[0.2em] text-gold/65">{label}</dt>
                  <dd className="text-[14px] leading-relaxed text-ivory/80">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-xl border border-gold/20 bg-gold/[0.06] px-4 py-3 font-display text-[1.02rem] italic leading-relaxed text-ivory/65">
              “You were born under a Moon that was still becoming full. Perhaps that is why you have always had a way of making things grow.”
            </p>
          </motion.div>
        </div>
      </section>

      {/* Real night-sky photography collection */}
      <section className="relative px-4 pb-12 sm:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[1.8rem] border border-gold/25 bg-[#080612]/85 shadow-[0_35px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm">
          <div className="flex flex-col gap-4 border-b border-gold/15 px-5 py-5 sm:px-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-2 text-gold/70">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" /> The night sky, kept like photographs
                </p>
                <h2 className="mt-1.5 font-display text-[1.7rem] leading-none text-ivory sm:text-[2rem]">Look up with me</h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skyGroups.map((group) => (
                  <button
                    key={group.key}
                    type="button"
                    onClick={() => setSelected(group.key)}
                    aria-pressed={selected === group.key}
                    className={cn(
                      'inline-flex min-h-9 items-center rounded-full border px-3 text-[9px] font-medium uppercase tracking-[0.16em] transition-colors',
                      selected === group.key
                        ? 'border-gold bg-gold text-secondary'
                        : 'border-gold/25 text-gold/75 hover:bg-gold/10'
                    )}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#05040C] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[23rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGroup.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0.15 : 0.7 }}
                  className="absolute inset-0"
                >
                  <img
                    src={assetUrl(activeGroup.image)}
                    alt={activeGroup.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,4,12,0.1)_0%,transparent_40%,rgba(5,4,12,0.72)_100%)]" />
                </motion.div>
              </AnimatePresence>
              <span className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-full border border-white/10 bg-[#0A0716]/70 px-4 py-2 text-[8px] uppercase tracking-[0.18em] text-ivory/65 backdrop-blur sm:text-[9px]">
                <span>{activeGroup.caption}</span>
              </span>
            </div>

            <div className="flex flex-col justify-center border-t border-gold/15 px-6 py-7 sm:px-7 lg:border-l lg:border-t-0" aria-live="polite">
              <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-gold/70">{activeGroup.label}</p>
              <h3 className="mt-2 font-display text-[1.8rem] leading-[1.06] text-ivory sm:text-[2.05rem]">{activeGroup.title}</h3>
              <Ornament className="mt-4 !justify-start" tone="gold" />
              <p className="mt-4 text-[14.5px] leading-[1.75] text-ivory/72">{activeGroup.note}</p>
              <div className="mt-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-gold/60">
                <DolphinMark className="h-7 w-9 text-gold/80" />
                <span>For my dolphin, under her sky</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-5 pb-16 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">
          <StarDots className="mx-auto h-6 w-28 text-gold/70" />
          <p className="mx-auto mt-5 max-w-2xl font-display text-[1.5rem] italic leading-[1.55] text-ivory/78 sm:text-[1.8rem]">
            “The sky was already yours before anyone knew your name. It has been keeping a place for you ever since.”
          </p>
          <p className="mt-4 font-script text-[1.9rem] text-gold">16 January 2005</p>
        </div>
      </section>
    </div>
  );
}
