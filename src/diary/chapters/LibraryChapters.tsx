import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Feather,
  Flower2,
  Heart,
  Home,
  Mail,
  Moon,
  Music2,
  Orbit,
  Palette,
  Snowflake,
  Sparkles,
  Star
} from 'lucide-react';
import { Dialog } from '../../components/Dialog';
import { Ornament } from '../../components/ui';
import { useContent } from '../../context/ContentContext';
import { cn, parseParagraphs, parseStanzas } from '../../lib/utils';
import type { IfYouWereItem } from '../../types/content';

interface Reading {
  title: string;
  subtitle: string;
  body: string;
  kind: 'poem' | 'letter' | 'note' | 'word' | 'thought';
  meta: string;
}

type LibraryKey = 'poems' | 'letters' | 'charms' | 'unexplained' | 'thoughts' | 'words';

const libraryTabs: Array<{ key: LibraryKey; label: string; hint: string }> = [
  { key: 'poems', label: 'Poems', hint: 'twelve ways of saying your name' },
  { key: 'letters', label: 'Letters', hint: 'for the days you need words' },
  { key: 'words', label: 'Thirty little pieces', hint: 'the first thirty pages of my heart' },
  { key: 'charms', label: 'Little things', hint: 'a small museum of you' },
  { key: 'unexplained', label: 'New words', hint: 'ten feelings with new names' },
  { key: 'thoughts', label: 'Thoughts', hint: 'quiet truths for your heart' }
];

function ReadingDialog({ reading, onClose }: { reading: Reading | null; onClose: () => void }) {
  const { content } = useContent();
  return (
    <Dialog open={reading !== null} onClose={onClose} labelledBy="diary-reading-title" className="!max-w-3xl !border-gold/35 !bg-[#FFF9F1] !p-0">
      {reading && (
        <div className="relative px-6 pb-10 pt-12 sm:px-12 sm:pb-12 sm:pt-14">
          <div className="text-center">
            <p className="eyebrow text-primary/45">{reading.meta}</p>
            <h2 id="diary-reading-title" className="mt-3 text-balance font-display text-[2.1rem] leading-[1.02] text-primary sm:text-[2.8rem]">
              {reading.title}
            </h2>
            {reading.subtitle && <p className="mt-2 font-script text-[1.7rem] leading-tight text-accent sm:text-[2rem]">{reading.subtitle}</p>}
            <Ornament className="mt-5" tone="rose" />
          </div>

          <div className="mt-7">
            {reading.kind === 'poem' ? (
              <div className="space-y-6 text-center font-display text-[1.25rem] leading-[1.65] text-ink/85 sm:text-[1.4rem]">
                {parseStanzas(reading.body).map((lines, stanzaIndex) => (
                  <div key={stanzaIndex} className="space-y-1">
                    {lines.map((line, lineIndex) => (
                      <p key={lineIndex}>{line || '\u00A0'}</p>
                    ))}
                  </div>
                ))}
              </div>
            ) : reading.kind === 'letter' ? (
              <div className="space-y-4">
                {parseParagraphs(reading.body).map((paragraph, index, paragraphs) => (
                  <p
                    key={index}
                    className={cn(
                      'text-[1.08rem] leading-[1.88] text-ink/82 sm:text-[1.17rem]',
                      index === 0 && paragraph.startsWith('Dear') ? 'font-hand text-[1.9rem] leading-none text-primary' : 'font-display',
                      index === paragraphs.length - 1 && paragraph.length < 80 && 'pt-2 font-hand text-[1.7rem] text-primary'
                    )}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {parseParagraphs(reading.body).map((paragraph, index) => (
                  <p key={index} className={cn('leading-[1.85] text-ink/82', reading.kind === 'thought' ? 'text-center font-display text-[1.25rem] italic sm:text-[1.4rem]' : 'text-[1.05rem] sm:text-[1.12rem]')}>
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
          </div>
          <p className="mt-8 text-center font-script text-2xl leading-none text-primary/65">— for {content.people.herName}, always</p>
        </div>
      )}
    </Dialog>
  );
}

export function LibraryChapter() {
  const { content } = useContent();
  const [tab, setTab] = useState<LibraryKey>('poems');
  const [selected, setSelected] = useState<Reading | null>(null);
  const reduce = useReducedMotion();

  const readings = useMemo<Record<LibraryKey, Reading[]>>(
    () => ({
      poems: content.library.poems.map((poem, index) => ({
        title: poem.title,
        subtitle: poem.subtitle,
        body: poem.body,
        kind: 'poem',
        meta: `Poem ${String(index + 1).padStart(2, '0')} · ${content.library.poems.length} in the collection`
      })),
      letters: content.library.letters.map((letter, index) => ({
        title: letter.title,
        subtitle: letter.subtitle,
        body: letter.body,
        kind: 'letter',
        meta: `Letter ${String(index + 1).padStart(2, '0')} · ${content.library.letters.length} in the collection`
      })),
      words: content.words.map((word, index) => ({
        title: word.title,
        subtitle: word.category,
        body: word.body,
        kind: 'note',
        meta: `Little piece ${String(index + 1).padStart(2, '0')} of 30`
      })),
      charms: content.library.charms.map((note, index) => ({
        title: note.title,
        subtitle: '',
        body: note.body,
        kind: 'note',
        meta: `Little thing ${String(index + 1).padStart(2, '0')}`
      })),
      unexplained: content.library.unexplained.map((note, index) => ({
        title: note.title,
        subtitle: 'a feeling, given a name at last',
        body: note.body,
        kind: 'word',
        meta: `New word ${String(index + 1).padStart(2, '0')}`
      })),
      thoughts: content.library.thoughts.map((note, index) => ({
        title: note.title,
        subtitle: '',
        body: note.body,
        kind: 'thought',
        meta: `Thought ${String(index + 1).padStart(2, '0')}`
      }))
    }),
    [content]
  );

  const current = readings[tab];
  const total = content.words.length + content.library.poems.length + content.library.letters.length + content.library.charms.length + content.library.unexplained.length + content.library.thoughts.length;

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_8%,rgba(214,180,119,0.35),transparent_35%),radial-gradient(circle_at_88%_20%,rgba(217,155,177,0.25),transparent_36%)]" />
      <section className="relative px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-5xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-white/45 text-[#8A5E2C] shadow-paper">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter V · An antique literary journal</p>
          <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.96] text-primary sm:text-[4rem]">The Library of Love</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A3B59] sm:text-[2.4rem]">where every feeling finds a page</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            {total} pieces of writing live on these shelves: original poems, heartfelt letters, little observations, coined words and quiet thoughts. Pull any spine and it will open for you.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Library collections">
            {libraryTabs.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.key)}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.16em] transition-all',
                    active ? 'border-primary bg-primary text-gold shadow-paper' : 'border-primary/15 bg-white/55 text-primary/65 hover:border-primary/40 hover:text-primary'
                  )}
                >
                  {item.label}
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[9px]', active ? 'bg-gold/20 text-gold' : 'bg-primary/5 text-primary/50')}>{readings[item.key].length}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-center font-script text-xl text-primary/55">{libraryTabs.find((item) => item.key === tab)?.hint}</p>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              role="tabpanel"
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -8 }}
              transition={{ duration: reduce ? 0.15 : 0.3 }}
              className={cn('mt-8 grid gap-4', tab === 'poems' || tab === 'letters' ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}
            >
              {current.map((reading, index) => (
                <button
                  key={`${tab}-${index}`}
                  type="button"
                  onClick={() => setSelected(reading)}
                  aria-haspopup="dialog"
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-[#b98e4f]/30 bg-[#FFFBF5] p-5 text-left shadow-[0_18px_40px_-26px_rgba(67,13,37,0.55)] outline-none transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-card focus-visible:ring-2 focus-visible:ring-gold sm:p-6"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-7 font-display text-[5.6rem] italic leading-none text-accent/15 transition-colors group-hover:text-accent/25">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="eyebrow relative flex items-center gap-2 text-primary/40">
                    {tab === 'poems' ? <Feather className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> : tab === 'letters' ? <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />}
                    {tab === 'poems' ? 'Poem' : tab === 'letters' ? 'Letter' : tab === 'words' ? 'Piece' : tab === 'charms' ? 'Little thing' : tab === 'unexplained' ? 'New word' : 'Thought'} {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="relative mt-4 block font-display text-[1.65rem] leading-[1.04] text-primary">{reading.title}</span>
                  {reading.subtitle && <span className="relative mt-1 block font-script text-[1.4rem] leading-tight text-[#8A3B59]">{reading.subtitle}</span>}
                  <span className="relative mt-3 line-clamp-2 block font-display text-[1rem] italic leading-relaxed text-ink/55">
                    {reading.body.split('\n').filter(Boolean).slice(0, 2).join(' / ')}
                  </span>
                  <span className="relative mt-5 inline-flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.22em] text-primary">
                    Read this page
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>

          {current.length === 0 && (
            <p className="mt-8 rounded-2xl border border-dashed border-primary/20 bg-white/45 p-10 text-center text-ink/55">This shelf is waiting for its first page.</p>
          )}
        </div>
      </section>

      <ReadingDialog reading={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

const ifThemes = {
  winter: { icon: Snowflake, card: 'from-[#EAF1F7] via-[#DCE8F2] to-[#C7D9E8] text-[#24384A] border-white/70', dialog: 'bg-gradient-to-br from-[#EDF3F8] via-[#DEE9F2] to-[#C9DAE8] text-[#24384A]' },
  rose: { icon: Flower2, card: 'from-[#FBEAEF] via-[#F1CFDB] to-[#DFA9BC] text-[#35101F] border-white/70', dialog: 'bg-gradient-to-br from-[#FDF1F5] via-[#F4D6E0] to-[#E1ACBF] text-[#35101F]' },
  star: { icon: Star, card: 'from-[#34122A] via-[#260D1B] to-[#170610] text-ivory border-gold/35', dialog: 'bg-gradient-to-br from-[#3A1228] via-[#260D1B] to-[#16050E] text-ivory' },
  colour: { icon: Palette, card: 'from-[#F8E7EC] via-[#ECC4D1] to-[#E4C292] text-[#35101F] border-white/70', dialog: 'bg-[linear-gradient(135deg,#FAEAF0_0%,#EFC9D5_45%,#E9CCA0_100%)] text-[#35101F]' },
  song: { icon: Music2, card: 'from-[#5B1733] via-[#430D25] to-[#260D1B] text-ivory border-gold/35', dialog: 'bg-gradient-to-br from-[#5B1733] via-[#3A1022] to-[#220A16] text-ivory' },
  moon: { icon: Moon, card: 'from-[#2F1738] via-[#241026] to-[#150812] text-ivory border-blush/25', dialog: 'bg-gradient-to-br from-[#34203E] via-[#221026] to-[#13070F] text-ivory' },
  dream: { icon: Cloud, card: 'from-[#F6EBF5] via-[#E9D5EA] to-[#D8C1E0] text-[#2F1638] border-white/70', dialog: 'bg-gradient-to-br from-[#F8EFF7] via-[#EAD8EC] to-[#D8C1E0] text-[#2F1638]' },
  place: { icon: Home, card: 'from-[#FBF0DC] via-[#F1DDBB] to-[#E3C594] text-[#3A1A12] border-white/70', dialog: 'bg-gradient-to-br from-[#FCF3E3] via-[#F2E0C1] to-[#E5C99B] text-[#3A1A12]' },
  constellation: { icon: Orbit, card: 'from-[#33112A] via-[#220B1A] to-[#12050D] text-ivory border-gold/35', dialog: 'bg-[radial-gradient(circle_at_50%_20%,#4A1834_0%,#220B1A_55%,#12050D_100%)] text-ivory' },
  memory: { icon: Heart, card: 'from-[#FFF6EF] via-[#F7E3E4] to-[#ECC8D2] text-[#35101F] border-white/70', dialog: 'bg-gradient-to-br from-[#FFF7F0] via-[#F8E4E6] to-[#EDCBD4] text-[#35101F]' }
} as const;

function isDarkTheme(theme: IfYouWereItem['theme']): boolean {
  return theme === 'star' || theme === 'song' || theme === 'moon' || theme === 'constellation';
}

export function IfYouWereChapter() {
  const { content } = useContent();
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected !== null ? content.ifYouWere[selected] : null;
  const reduce = useReducedMotion();

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_10%,rgba(255,255,255,0.65),transparent_35%),radial-gradient(circle_at_6%_66%,rgba(244,220,229,0.9),transparent_42%)]" />
      <section className="relative px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-white/50 text-[#8A3B59] shadow-paper">
            <Feather className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter VI · A collection of diary spreads</p>
          <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.96] text-primary sm:text-[4rem]">If You Were…</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A3B59] sm:text-[2.4rem]">ten little imaginings, one unmistakable you</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            Choose a card. I have imagined you as a season, a flower, a star, a song — and somehow, every time, it turns into another way of saying how lovely you are.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {content.ifYouWere.map((item, index) => {
            const theme = ifThemes[item.theme];
            const Icon = theme.icon;
            const dark = isDarkTheme(item.theme);
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduce ? 0.15 : 0.55, delay: reduce ? 0 : (index % 5) * 0.05 }}
                onClick={() => setSelected(index)}
                aria-label={`${item.prompt}: ${item.element}. Open this card.`}
                aria-haspopup="dialog"
                className={cn('group relative flex aspect-[3/4.3] w-full flex-col justify-between overflow-hidden rounded-[1.4rem] border bg-gradient-to-br p-4 text-left shadow-[0_20px_44px_-24px_rgba(67,13,37,0.6)] outline-none transition-all duration-500 hover:-translate-y-2 hover:shadow-card focus-visible:ring-2 focus-visible:ring-gold sm:p-5', theme.card)}
              >
                <span aria-hidden="true" className={cn('pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl', dark ? 'bg-gold/15' : 'bg-white/45')} />
                <span aria-hidden="true" className={cn('pointer-events-none absolute inset-3 rounded-[1.05rem] border', dark ? 'border-white/10' : 'border-current/10')} />
                <span className="relative flex items-center justify-between gap-2">
                  <span className={cn('text-[8px] font-medium uppercase tracking-[0.22em]', dark ? 'text-gold/75' : 'opacity-55')}>Card {String(index + 1).padStart(2, '0')}</span>
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-full border transition-transform duration-500 group-hover:rotate-12', dark ? 'border-gold/30 bg-white/5 text-gold' : 'border-current/15 bg-white/30')}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </span>
                <span className="relative block">
                  <span className={cn('block font-script text-[1.55rem] leading-[0.95] sm:text-[1.8rem]', dark ? 'text-gold' : 'opacity-70')}>{item.element.split(',')[0]}</span>
                  <span className="mt-2 block font-display text-[1.28rem] leading-[1.05] sm:text-[1.45rem]">{item.prompt}</span>
                </span>
                <span className={cn('relative flex items-center justify-between text-[8px] font-medium uppercase tracking-[0.2em]', dark ? 'text-gold/80' : 'opacity-60')}>
                  Turn the card
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      <Dialog open={active !== null} onClose={() => setSelected(null)} labelledBy="if-diary-title" className="!max-w-3xl !border-0 !bg-transparent !shadow-none">
        {active && selected !== null && (() => {
          const theme = ifThemes[active.theme];
          const Icon = theme.icon;
          const dark = isDarkTheme(active.theme);
          return (
            <div className={cn('relative overflow-hidden rounded-t-[2rem] px-6 pb-9 pt-12 sm:rounded-[2rem] sm:px-12 sm:pb-12 sm:pt-14', theme.dialog)}>
              <span aria-hidden="true" className={cn('pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl', dark ? 'bg-gold/15' : 'bg-white/45')} />
              <span aria-hidden="true" className={cn('pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full border', dark ? 'border-gold/15' : 'border-current/10')} />
              <div className="relative text-center">
                <span className={cn('mx-auto flex h-16 w-16 items-center justify-center rounded-full border', dark ? 'border-gold/40 bg-white/5 text-gold' : 'border-current/15 bg-white/35')}>
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className={cn('eyebrow mt-6', dark ? 'text-gold/80' : 'opacity-55')}>{active.prompt}</p>
                <h2 id="if-diary-title" className="mx-auto mt-2 max-w-xl text-balance font-display text-[2.2rem] leading-[1.02] sm:text-[3rem]">{active.element}</h2>
                <Ornament className="mt-5" tone={dark ? 'gold' : 'rose'} />
                <p className={cn('mx-auto mt-6 max-w-2xl whitespace-pre-line font-display text-[1.12rem] leading-[1.85] sm:text-[1.24rem]', dark ? 'text-ivory/82' : 'opacity-80')}>
                  {active.body}
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {selected > 0 && (
                    <button type="button" onClick={() => setSelected(selected - 1)} className={cn('btn min-h-11 border px-5', dark ? 'border-gold/35 text-gold hover:bg-gold/10' : 'border-current/20 hover:bg-white/30')}>
                      Previous card
                    </button>
                  )}
                  {selected < content.ifYouWere.length - 1 && (
                    <button type="button" onClick={() => setSelected(selected + 1)} className={cn('btn min-h-11 px-5', dark ? 'bg-gold text-secondary hover:bg-[#e6c88f]' : 'bg-primary text-ivory hover:bg-secondary')}>
                      Next card <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button type="button" onClick={() => setSelected(null)} className={cn('btn min-h-11 border px-5', dark ? 'border-gold/35 text-gold hover:bg-gold/10' : 'border-current/20 hover:bg-white/30')}>
                    Back to the cards
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
}
