import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarHeart, Clock, Heart, Sparkles, Star } from 'lucide-react';
import { Atmosphere, StarDust } from '../../components/Atmosphere';
import { ArtImage } from '../../components/ArtImage';
import { Countdown } from '../../components/Countdown';
import { Typewriter } from '../../components/Typewriter';
import { Ornament } from '../../components/ui';
import { useContent } from '../../context/ContentContext';
import { parseParagraphs } from '../../lib/utils';
import { DolphinMark, PenguinMark, PressedFlower } from '../art';

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0.15 : 0.75, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function PrologueChapter() {
  const { content } = useContent();
  const name = content.people.herName;
  return (
    <section className="relative isolate overflow-hidden px-5 py-20 text-center text-ivory sm:px-8 sm:py-28">
      <Atmosphere variant="night" density={1.25} />
      <StarDust />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.16),rgba(214,180,119,0.06)_45%,transparent_70%)] blur-2xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl">
        <Reveal>
          <p className="eyebrow text-gold/75">Chapter I · Before the beginning</p>
          <div className="mx-auto mt-7 flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-gold/5 text-gold shadow-glow">
            <Sparkles className="h-7 w-7" aria-hidden="true" />
          </div>
        </Reveal>
        <div className="mt-9 space-y-8 font-display text-[1.75rem] leading-[1.24] text-ivory/90 sm:text-[2.5rem]">
          <Reveal delay={0.1}><p>Somewhere in this endless universe...</p></Reveal>
          <Reveal delay={0.25}>
            <p className="mx-auto max-w-2xl text-ivory/70">...there is someone who makes everything feel a little more beautiful.</p>
          </Reveal>
          <Reveal delay={0.4}>
            <p className="text-gold">
              That someone is <span className="font-script text-[1.45em] leading-none">{name}.</span>
            </p>
          </Reveal>
          <Reveal delay={0.55}>
            <Ornament tone="gold" />
            <p className="mt-7 text-[2.2rem] leading-[1.05] sm:text-[3.2rem]">Your story begins here.</p>
          </Reveal>
        </div>
        <Reveal delay={0.7}>
          <p className="mx-auto mt-8 max-w-lg text-[15px] leading-relaxed text-ivory/55">
            You are holding a diary made of sixteen chapters. Turn the pages slowly. Some open into letters, some into gardens, some into whole little worlds. None of them are in a hurry.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function BirthdayChapter() {
  const { content } = useContent();
  const name = content.people.herName;
  return (
    <div className="text-primary">
      <section className="relative isolate overflow-hidden px-5 pb-14 pt-16 text-center sm:px-8 sm:pb-20 sm:pt-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_8%,rgba(214,180,119,0.4),transparent_36%),radial-gradient(circle_at_8%_70%,rgba(244,220,229,0.9),transparent_42%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-10 h-56 w-56 rounded-full border border-gold/25" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-6 top-20 h-40 w-40 rounded-full border border-dashed border-gold/30 animate-slow-rotate" />
        <div className="relative mx-auto max-w-4xl">
          <Reveal>
            <p className="eyebrow text-primary/50">Chapter II · 16 January</p>
            <p className="mt-6 font-script text-[2.1rem] leading-none text-accent sm:text-[2.6rem]">Today is yours</p>
            <h1 className="mt-2 text-balance font-display text-[2.9rem] leading-[0.92] text-primary sm:text-[4.6rem]">
              Happy Birthday,
              <span className="mt-1 block font-script text-[1.35em] leading-[0.95] text-[#7E2342]">{name}.</span>
            </h1>
            <Ornament className="mt-6" tone="rose" />
            <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-relaxed text-ink/65 sm:text-base">{content.hero.subtitle}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-primary/55">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/55 px-4 py-2">
                <CalendarHeart className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                16 January 2005
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/55 px-4 py-2">
                <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                6:00 in the morning
              </span>
            </div>
          </Reveal>

          <Reveal className="mx-auto mt-10 max-w-3xl" delay={0.1}>
            <Countdown />
          </Reveal>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8 sm:pb-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <div className="relative">
              <div aria-hidden="true" className="absolute -inset-3 -rotate-1 rounded-[2rem] border border-gold/40 bg-[#F4DCE5]/50" />
              <article className="paper relative rounded-[1.8rem] border border-gold/35 px-6 py-9 sm:px-12 sm:py-12">
                <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 bg-gold/40 shadow-sm" />
                <div className="flex items-center justify-between gap-4 border-b border-primary/10 pb-4">
                  <p className="eyebrow text-primary/45">{content.hero.letterTitle}</p>
                  <p className="font-display text-sm italic text-primary/50">for {name}</p>
                </div>
                <Typewriter
                  text={content.hero.letter}
                  showSkip
                  speed={11}
                  className="mt-6 whitespace-pre-wrap font-hand text-[1.5rem] font-medium leading-[1.5] text-ink/85 sm:text-[1.68rem]"
                />
                <div className="mt-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-primary/40">Always, yours</p>
                    <p className="mt-1 font-script text-4xl leading-none text-primary">With all my heart</p>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-paper sm:h-16 sm:w-16">
                    <Heart className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </article>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export function MotherChapter({ onTurnPage }: { onTurnPage?: () => void }) {
  const { content } = useContent();
  const mother = content.mother;
  const paragraphs = parseParagraphs(mother.letter);
  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_8%,rgba(217,155,177,0.3),transparent_34%),radial-gradient(circle_at_92%_18%,rgba(214,180,119,0.36),transparent_38%),radial-gradient(circle_at_50%_100%,rgba(244,220,229,0.75),transparent_46%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-10 top-24 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(255,247,240,0.85),transparent_68%)] blur-2xl" />

      <section className="relative px-5 pb-10 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <PressedFlower className="mx-auto h-24 w-24 -rotate-6 drop-shadow-[0_8px_14px_rgba(67,13,37,0.2)]" />
          <Reveal>
            <p className="eyebrow mt-5 text-primary/50">Chapter III · A floral interlude</p>
            <h1 className="mx-auto mt-4 max-w-3xl text-balance font-display text-[2.45rem] leading-[0.98] text-primary sm:text-[3.6rem]">
              {mother.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl font-script text-[1.75rem] leading-[1.15] text-[#8A3B59] sm:text-[2.15rem]">
              “{mother.subtitle}”
            </p>
            <Ornament className="mt-6" tone="rose" />
          </Reveal>
        </div>
      </section>

      <section className="relative px-4 pb-14 sm:px-8">
        <Reveal className="relative mx-auto max-w-4xl" delay={0.08}>
          <PressedFlower className="pointer-events-none absolute -left-6 -top-10 z-10 hidden h-36 w-36 rotate-[-24deg] drop-shadow-[0_10px_18px_rgba(67,13,37,0.22)] lg:block" />
          <PressedFlower flip className="pointer-events-none absolute -bottom-12 -right-7 z-20 hidden h-40 w-40 rotate-[22deg] drop-shadow-[0_10px_18px_rgba(67,13,37,0.22)] lg:block" />

          <article className="relative overflow-hidden rounded-[1.2rem] border border-[#caa77b]/60 bg-[linear-gradient(160deg,#FFFAF2_0%,#F8EDDD_48%,#F1E1CB_100%)] px-6 py-10 shadow-[0_35px_80px_-38px_rgba(67,13,37,0.55)] sm:px-12 sm:py-14">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-14 bg-[radial-gradient(ellipse_at_top,rgba(214,180,119,0.3),transparent_70%)]" />
            <span aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-gold/30" />
            <span aria-hidden="true" className="absolute -right-5 -top-5 h-24 w-24 rounded-full border border-dashed border-gold/30" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[0.9rem] border border-[#b98e4f]/25" />

            <div className="relative">
              <div className="flex items-center justify-between gap-3 border-b border-[#b98e4f]/25 pb-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-primary/45">With gratitude</p>
                <Heart className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>

              <div className="mt-7 space-y-5">
                {paragraphs.map((paragraph, index) => {
                  const isGreeting = index === 0 && paragraph.length < 60;
                  const isLast = index === paragraphs.length - 1;
                  return (
                    <p
                      key={index}
                      className={
                        isGreeting
                          ? 'font-script text-[2.2rem] leading-none text-primary sm:text-[2.6rem]'
                          : isLast
                            ? 'border-l-2 border-gold/60 pl-4 font-display text-[1.15rem] italic leading-[1.8] text-primary/80 sm:text-[1.25rem]'
                            : 'font-display text-[1.12rem] leading-[1.9] text-ink/80 sm:text-[1.23rem]'
                      }
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              <div className="mt-9 flex items-end justify-between gap-4 border-t border-[#b98e4f]/25 pt-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-primary/40">{mother.signature}</p>
                  <p className="mt-1 font-script text-[2.3rem] leading-none text-primary">Always, with love</p>
                  <p className="mt-2 flex items-center gap-2 font-hand text-[1.05rem] leading-none text-primary/55">
                    <PenguinMark className="h-6 w-6 text-[#8E2749]" />
                    a little penguin, for my little penguin
                  </p>
                </div>
                <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-paper">
                  <Star className="h-5 w-5" />
                </span>
              </div>
            </div>
          </article>
        </Reveal>
      </section>

      <section className="relative px-5 pb-14 text-center sm:px-8">
        <Reveal className="mx-auto max-w-3xl">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-gradient-to-br from-[#8E2749] to-[#430D25] text-gold shadow-paper">
            <Heart className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mx-auto mt-5 max-w-2xl text-balance font-display text-[1.75rem] leading-[1.22] text-primary sm:text-[2.35rem]">
            “{mother.closing}”
          </p>
          <Ornament className="mt-6" tone="rose" />
          {onTurnPage && (
            <button
              type="button"
              onClick={onTurnPage}
              className="group mt-7 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-gold/70 bg-gradient-to-b from-[#F3DDB4] via-[#E2C38E] to-[#C9A469] px-7 text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary shadow-[0_12px_28px_-14px_rgba(67,13,37,0.6)] transition-all duration-300 hover:-translate-y-0.5"
            >
              Turn the page
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          )}
        </Reveal>
      </section>
    </div>
  );
}

export function UniverseChapter() {
  const { content } = useContent();
  const name = content.people.herName;
  const heroPhoto = content.photos.find((photo) => photo.id === content.hero.photoId) ?? content.photos[0];
  return (
    <div className="relative overflow-hidden text-ivory">
      <section className="relative isolate overflow-hidden px-5 pb-16 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-24">
        <Atmosphere variant="night" density={1.15} />
        <StarDust className="opacity-60" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(217,155,177,0.16),transparent_52%)]" />
        <div className="relative mx-auto max-w-4xl">
          <Reveal>
            <p className="eyebrow text-gold/75">Chapter IV · An entire universe</p>
            <h1 className="mt-4 text-balance font-display text-[2.7rem] leading-[0.96] text-ivory sm:text-[4rem]">
              Welcome to your universe,
              <span className="mt-1 block font-script text-[1.25em] leading-[0.95] text-gold">{name}.</span>
            </h1>
            <Ornament className="mt-6" tone="gold" />
            <p className="mx-auto mt-5 max-w-2xl font-display text-[1.25rem] italic leading-[1.65] text-ivory/72 sm:text-[1.45rem]">
              An entire universe, created for the girl who makes my little universe beautiful.
            </p>
            <p className="mx-auto mt-5 max-w-xl text-[14.5px] leading-relaxed text-ivory/62 sm:text-[15px]">
              The penguin and the dolphin are the special names I call you. Two small words, kept just between us. You will find them tucked into these pages like little winks — a penguin near a letter, a dolphin under the stars.
            </p>
          </Reveal>

          <Reveal className="relative mx-auto mt-10 w-full max-w-[24rem] sm:max-w-[27rem]" delay={0.1}>
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[114%] w-[114%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.34),rgba(214,180,119,0.13)_44%,transparent_69%)] blur-2xl animate-glow-pulse" />
            <div aria-hidden="true" className="absolute -inset-4 rounded-t-[13rem] rounded-b-[2.5rem] border border-gold/30 sm:-inset-5" />
            <div aria-hidden="true" className="absolute -inset-8 rounded-t-[15rem] rounded-b-[3rem] border border-dashed border-gold/15" />
            <div className="relative overflow-hidden rounded-t-[12rem] rounded-b-[2.1rem] border border-gold/55 bg-[#1D0812] p-2.5 shadow-[0_45px_100px_-35px_rgba(0,0,0,0.9)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[11rem] rounded-b-[1.6rem]">
                <ArtImage
                  src={heroPhoto?.url || '/images/penguin-dolphin.jpg'}
                  alt={heroPhoto?.caption || 'A little penguin and a dolphin together under a starry sky'}
                  eager
                  sizes="(min-width: 640px) 430px, 90vw"
                  className="h-full w-full object-cover"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(38,13,27,0.03)_0%,transparent_45%,rgba(38,13,27,0.82)_100%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-t-[10.4rem] rounded-b-[1.35rem] border border-gold/30" />
                <div className="absolute inset-x-5 bottom-5 text-center sm:bottom-7">
                  <p className="font-script text-[2rem] leading-none text-gold sm:text-[2.4rem]">My favourite view</p>
                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.25em] text-ivory/65">In the whole universe</p>
                </div>
              </div>
            </div>
            <Sparkles aria-hidden="true" className="absolute -left-4 top-16 h-6 w-6 text-gold/80 animate-float sm:-left-8" />
            <Heart aria-hidden="true" className="absolute -right-3 top-1/3 h-5 w-5 text-accent/80 animate-float sm:-right-7" />
          </Reveal>

          <Reveal className="mx-auto mt-12 max-w-2xl" delay={0.15}>
            <div className="grid gap-4 text-left sm:grid-cols-3">
              {[
                { icon: Sparkles, title: 'My little penguin', text: 'One of the two names I keep especially for you. Watch for him in these pages.' },
                { icon: Heart, title: 'My little dolphin', text: 'The other name that belongs only to you. A small sign of you, wherever you look.' },
                { icon: Star, title: 'And always you', text: 'No story invented, no memory borrowed. Just two names, and the girl they mean.' }
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-gold/20 bg-white/[0.045] p-5 backdrop-blur-sm">
                  <item.icon className="h-4 w-4 text-gold" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-[1.35rem] leading-tight text-ivory">{item.title}</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ivory/58">{item.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-7 flex items-center justify-center gap-2.5 font-script text-[1.85rem] leading-none text-gold/85">
              <PenguinMark className="h-8 w-8 text-gold/80" />
              penguin. dolphin. you.
              <DolphinMark className="h-6 w-9 text-gold/80" />
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
