import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Gift,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  LockKeyhole,
  Sparkles,
  Star
} from 'lucide-react';
import { Atmosphere } from '../components/Atmosphere';
import { ArtImage } from '../components/ArtImage';
import { ImageViewer } from '../components/ImageViewer';
import { Ornament } from '../components/ui';
import { useContent } from '../context/ContentContext';
import { useNoIndex } from '../hooks/useNoIndex';
import { ApiError, requestSecret } from '../lib/api';
import { cn, parseParagraphs, parseStanzas } from '../lib/utils';
import type { Photo, SecretPayload } from '../types/content';

type Status = 'locked' | 'checking' | 'unlocked';

function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#14050C]" aria-hidden="true">
      <Atmosphere variant="gold" density={0.95} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(91,23,51,0.45),transparent_58%),radial-gradient(ellipse_at_50%_100%,rgba(10,3,7,0.75),transparent_55%)]" />
    </div>
  );
}

export function SecretPage() {
  useNoIndex();
  const { content } = useContent();
  const reduce = useReducedMotion();
  const herName = content.people.herName;

  useEffect(() => {
    document.title = `A hidden door · ${content.meta.siteName}`;
  }, [content.meta.siteName]);

  const [status, setStatus] = useState<Status>('locked');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payload, setPayload] = useState<SecretPayload | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const privatePhotos = useMemo<Photo[]>(
    () =>
      (payload?.photos ?? []).map((photo) => ({
        id: photo.id,
        url: photo.url,
        caption: photo.caption,
        date: '',
        note: 'A private photograph, kept behind the star door.',
        albumId: 'private',
        placeholder: false,
        beauty: false,
        favorite: false
      })),
    [payload]
  );

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) {
      setError('Enter the secret word to open this door.');
      return;
    }
    setStatus('checking');
    setError(null);
    try {
      const result = await requestSecret(password);
      setPayload(result);
      setPassword('');
      setStatus('unlocked');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      setStatus('locked');
      setError(err instanceof ApiError ? err.message : 'The door did not open. Please try again.');
    }
  };

  const lock = () => {
    setPayload(null);
    setPassword('');
    setError(null);
    setViewerIndex(null);
    setStatus('locked');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <main className="relative min-h-screen bg-[#14050C] text-ivory">
      <Backdrop />

      {/* A quiet golden bloom the moment the door gives way. */}
      <AnimatePresence>
        {status === 'unlocked' && payload && (
          <motion.div
            key="gold-bloom"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,235,190,0.95)_0%,rgba(214,180,119,0.5)_26%,rgba(91,23,51,0.22)_54%,transparent_78%)]"
              initial={{ opacity: 0, scale: 0.55 }}
              animate={reduce ? { opacity: [0, 0.65, 0] } : { opacity: [0, 1, 0], scale: [0.55, 1.08, 1.35] }}
              transition={{ duration: reduce ? 0.6 : 1.65, ease: 'easeOut', times: [0, 0.2, 1] }}
            />
            {!reduce && (
              <div className="absolute inset-0">
                {Array.from({ length: 14 }).map((_, index) => (
                  <motion.span
                    key={index}
                    className="absolute h-1.5 w-1.5 rounded-full bg-[#FFE4A8] shadow-[0_0_12px_rgba(255,220,150,0.9)]"
                    style={{ left: `${18 + ((index * 47) % 64)}%`, top: `${50 + ((index * 13) % 24)}%` }}
                    initial={{ opacity: 0, y: 20, scale: 0.4 }}
                    animate={{ opacity: [0, 1, 0], y: -110 - (index % 5) * 26, scale: [0.4, 1.1, 0.3] }}
                    transition={{ duration: 1.5 + (index % 4) * 0.2, delay: 0.1 + (index % 5) * 0.06, ease: 'easeOut' }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {status !== 'unlocked' || !payload ? (
          <motion.div
            key="gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
          >
            <div className="pointer-events-none absolute inset-3 rounded-[2rem] border border-gold/20 sm:inset-5" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-5 rounded-[1.6rem] border border-gold/10 sm:inset-8" aria-hidden="true" />
            <div className="pointer-events-none absolute left-6 top-6 h-8 w-8 border-l border-t border-gold/50 sm:left-9 sm:top-9" aria-hidden="true" />
            <div className="pointer-events-none absolute bottom-6 right-6 h-8 w-8 border-b border-r border-gold/50 sm:bottom-9 sm:right-9" aria-hidden="true" />

            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0.2 : 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-xl text-center"
            >
              <Link
                to="/"
                className="mb-9 inline-flex min-h-11 items-center gap-2 rounded-full pr-4 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory/50 transition-colors hover:text-gold"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/25">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </span>
                Back to the universe
              </Link>

              <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(214,180,119,0.35),transparent_68%)] blur-xl animate-glow-pulse" />
                <span aria-hidden="true" className="absolute inset-0 rounded-full border border-dashed border-gold/25 animate-slow-rotate" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-secondary/80 text-gold shadow-glow">
                  <LockKeyhole className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>

              <p className="eyebrow mt-7 text-gold/75">A hidden door</p>
              <h1 className="mt-4 text-balance font-display text-[2.7rem] leading-[0.98] text-ivory sm:text-[3.7rem]">
                Only You Can Open This.
              </h1>
              <p className="mt-3 font-script text-[2rem] leading-tight text-gold sm:text-[2.4rem]">
                some things are meant for one person only
              </p>
              <Ornament className="mt-6" tone="gold" />
              <p className="mx-auto mt-5 max-w-md text-[14.5px] leading-relaxed text-ivory/60">
                You found the star that does not announce itself. If you are reading this, the door was left here for you.
                Whisper the secret word, and it will open.
              </p>

              <form onSubmit={submit} noValidate className="relative mx-auto mt-8 max-w-md rounded-[1.8rem] border border-gold/25 bg-white/[0.04] p-5 text-left shadow-card backdrop-blur-md sm:p-7">
                <label htmlFor="secret-password" className="eyebrow block text-gold/75">
                  The secret word
                </label>
                <div className="relative mt-3">
                  <input
                    id="secret-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={200}
                    placeholder="Whisper it here…"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'secret-error' : undefined}
                    disabled={status === 'checking'}
                    className="min-h-14 w-full rounded-2xl border border-gold/25 bg-secondary/55 px-5 py-3.5 pr-14 text-base text-ivory outline-none transition-colors placeholder:text-ivory/30 focus:border-gold disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide secret word' : 'Show secret word'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ivory/50 transition-colors hover:text-gold"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>

                {error && (
                  <p id="secret-error" role="alert" className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-ivory/85">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'checking'}
                  className="group relative mt-5 inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-gold px-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary shadow-[0_0_45px_-14px_rgba(214,180,119,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e8ca92] disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {status === 'checking' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Listening for the word…
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      Open the door
                    </>
                  )}
                </button>

                <p className="mt-4 text-center font-script text-[1.25rem] leading-none text-gold/55">
                  some words are only ever meant for one person
                </p>
              </form>

              <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-ivory/30">
                Not every door is listed. Not every star is easy to find.
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="unlocked"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0.2 : 0.8 }}
            className="relative z-10 px-3 py-4 sm:px-6 sm:py-6"
          >
            <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-gold/25 bg-[#1E0914]/80 backdrop-blur-md">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 px-5 py-4 sm:px-8">
                <div className="flex items-center gap-2.5 text-gold">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-gold/10">
                    <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-gold/70">Unlocked · for {herName} only</p>
                    <p className="font-script text-xl leading-none text-gold">The hidden room</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/"
                    className="inline-flex min-h-11 items-center rounded-full border border-gold/25 px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory/65 transition-colors hover:border-gold/60 hover:text-gold"
                  >
                    Home
                  </Link>
                  <button
                    type="button"
                    onClick={lock}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/25 px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory/65 transition-colors hover:border-gold/60 hover:text-gold"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Lock again
                  </button>
                </div>
              </header>

              <div className="px-5 py-12 sm:px-10 sm:py-16 lg:px-16">
                {/* PRIVATE LETTER */}
                <motion.section
                  initial={{ opacity: 0, y: reduce ? 0 : 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0.2 : 0.9, delay: reduce ? 0 : 0.15 }}
                  className="relative text-center"
                >
                  <p className="eyebrow text-gold/75">For your eyes only</p>
                  <h1 className="mx-auto mt-4 max-w-3xl text-balance font-display text-[2.6rem] leading-[0.99] text-ivory sm:text-[3.8rem]">
                    {payload.content.letterTitle}
                  </h1>
                  <Ornament className="mt-6" tone="gold" />
                </motion.section>

                <section className="mx-auto mt-10 max-w-3xl">
                  <div className="relative rounded-[1.8rem] border border-gold/20 bg-[linear-gradient(160deg,rgba(91,23,51,0.55)_0%,rgba(38,13,27,0.65)_100%)] px-5 py-8 sm:px-10 sm:py-11">
                    <span aria-hidden="true" className="pointer-events-none absolute right-6 top-5 font-display text-7xl italic leading-none text-gold/15">“</span>
                    <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-10 w-10 border-l border-t border-gold/30" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-10 w-10 border-b border-r border-gold/30" />
                    <div className="relative space-y-5">
                      {parseParagraphs(payload.content.letterBody).map((paragraph, index, paragraphs) => {
                        const salutation = index === 0 && paragraph.length < 60;
                        const signoff = index === paragraphs.length - 1 && paragraph.length < 80;
                        return (
                          <p
                            key={index}
                            className={cn(
                              'whitespace-pre-line',
                              salutation
                                ? 'font-script text-[2.3rem] leading-none text-gold'
                                : signoff
                                  ? 'pt-2 text-right font-script text-[2.2rem] leading-tight text-gold'
                                  : 'text-center font-display text-[1.18rem] leading-[1.9] text-ivory/82 sm:text-[1.28rem]'
                            )}
                          >
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* PRIVATE PHOTOGRAPHS */}
                {privatePhotos.length > 0 && (
                  <section className="mt-16 border-t border-gold/15 pt-14">
                    <div className="text-center">
                      <p className="eyebrow text-gold/75">Private photographs</p>
                      <h2 className="mt-3 font-display text-[2.1rem] leading-[1.03] text-ivory sm:text-[2.7rem]">
                        Kept behind the star door.
                      </h2>
                      <p className="mt-2 font-script text-[1.8rem] text-accent">just for your eyes</p>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                      {privatePhotos.map((photo, index) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setViewerIndex(index)}
                          aria-label={`Open private photograph: ${photo.caption || 'untitled'}`}
                          className="group relative aspect-[4/5] overflow-hidden rounded-[1.3rem] border border-gold/25 bg-black/30 text-left outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <ArtImage src={photo.url} alt={photo.caption || 'A private photograph'} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#12050B]/85 via-transparent to-transparent" />
                          <span className="absolute inset-x-4 bottom-3 font-display text-[1.05rem] leading-tight text-ivory">{photo.caption || 'A private photograph'}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* PERSONAL MESSAGE */}
                <section className="mt-16 border-t border-gold/15 pt-14">
                  <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[1.8rem] border border-gold/30 bg-[radial-gradient(circle_at_15%_20%,rgba(214,180,119,0.2),transparent_45%),linear-gradient(155deg,#3D1023_0%,#250B18_100%)] px-6 py-9 text-center sm:px-10 sm:py-11">
                    <Sparkles className="mx-auto h-5 w-5 text-gold" aria-hidden="true" />
                    <p className="eyebrow mt-4 text-gold/75">A personal message</p>
                    <h2 className="mt-3 font-display text-[2.1rem] leading-[1.05] text-ivory sm:text-[2.7rem]">{payload.content.messageTitle}</h2>
                    <Ornament className="mt-5" tone="gold" />
                    <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-[1.1rem] leading-[1.9] text-ivory/80 sm:text-[1.18rem]">{payload.content.messageBody}</p>
                  </div>
                </section>

                {/* HIDDEN POEM */}
                <section className="mt-16 border-t border-gold/15 pt-14 text-center">
                  <p className="eyebrow text-gold/75">A hidden poem</p>
                  <h2 className="mt-3 font-display text-[2.3rem] leading-none text-ivory sm:text-[3rem]">{payload.content.poemTitle}</h2>
                  <Ornament className="mt-5" tone="gold" />
                  <div className="mx-auto mt-7 max-w-2xl space-y-6">
                    {parseStanzas(payload.content.poemBody).map((lines, stanzaIndex) => (
                      <div key={stanzaIndex} className="space-y-1.5">
                        {lines.map((line, lineIndex) => (
                          <p key={lineIndex} className="font-display text-[1.3rem] italic leading-[1.6] text-blush/90 sm:text-[1.45rem]">
                            {line || '\u00A0'}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                </section>

                {/* SECRET SURPRISE */}
                <section className="mt-16 border-t border-gold/15 pt-14">
                  <div className="mx-auto max-w-3xl rounded-[1.8rem] border border-gold/25 bg-white/[0.035] p-6 sm:p-10">
                    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-gold/10 text-gold shadow-glow">
                        <Gift className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="eyebrow text-gold/75">Your secret birthday surprise</p>
                        <h2 className="mt-2 font-display text-[2rem] leading-[1.05] text-ivory sm:text-[2.5rem]">{payload.content.surpriseTitle}</h2>
                        <p className="mt-4 whitespace-pre-line text-[1.05rem] leading-[1.88] text-ivory/75 sm:text-[1.12rem]">{payload.content.surpriseBody}</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* FINAL NOTE */}
                <section className="mt-16 border-t border-gold/15 pt-14 text-center">
                  <Star className="mx-auto h-5 w-5 text-gold" aria-hidden="true" />
                  <p className="eyebrow mt-4 text-gold/75">One last note</p>
                  <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line font-display text-[1.35rem] italic leading-[1.75] text-ivory/85 sm:text-[1.5rem]">{payload.content.finalNote}</p>
                  <p className="mt-7 font-script text-[2.4rem] leading-none text-gold">With all my love.</p>
                  <div className="mt-6 flex items-center justify-center gap-3" aria-hidden="true">
                    <span className="h-px w-14 bg-gold/35" />
                    <Heart className="h-4 w-4 text-accent" />
                    <span className="h-px w-14 bg-gold/35" />
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button type="button" onClick={lock} className="btn-light min-h-11 px-5 text-[10px]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Lock this door
                    </button>
                    <Link to="/" className="btn-gold min-h-11 px-5 text-[10px]">
                      Return to the diary
                    </Link>
                  </div>
                  <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-ivory/30">
                    This room is not listed anywhere. Keep the secret word close.
                  </p>
                </section>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ImageViewer photos={privatePhotos} index={viewerIndex} onClose={() => setViewerIndex(null)} onNavigate={setViewerIndex} />
    </main>
  );
}
