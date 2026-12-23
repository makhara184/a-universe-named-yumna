import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Atmosphere } from '../../components/Atmosphere';
import { ArtImage } from '../../components/ArtImage';
import { ImageViewer } from '../../components/ImageViewer';
import { Ornament } from '../../components/ui';
import { useContent } from '../../context/ContentContext';
import { cn, formatTime } from '../../lib/utils';
import type { Photo } from '../../types/content';

export function BeautyChapter() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const favouritePhoto =
    content.photos.find((photo) => photo.id === content.hero.photoId) ??
    content.photos.find((photo) => photo.id === content.beauty.favouritePhotoId) ??
    content.photos.find((photo) => photo.favorite) ??
    content.photos[0] ??
    null;

  const portraitList = useMemo<Photo[]>(() => {
    if (!favouritePhoto) return content.photos;
    return [favouritePhoto, ...content.photos.filter((photo) => photo.id !== favouritePhoto.id)];
  }, [content.photos, favouritePhoto]);

  const scrollCarousel = (direction: 1 | -1) => {
    const node = carouselRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.min(400, node.clientWidth * 0.82), behavior: reduce ? 'auto' : 'smooth' });
  };

  const openPhoto = (photo: Photo) => {
    const index = portraitList.findIndex((item) => item.id === photo.id);
    if (index >= 0) setViewerIndex(index);
  };

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(255,255,255,0.65),transparent_34%),radial-gradient(circle_at_6%_70%,rgba(244,220,229,0.9),transparent_42%)]" />
      <section className="relative px-5 pb-8 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-white/50 text-[#8A3B59] shadow-paper">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter XI · A special portrait experience</p>
          <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.96] text-primary sm:text-[4rem]">The Beauty of You</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A3B59] sm:text-[2.4rem]">in every light, in every way</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">{content.beauty.subtitle}</p>
        </div>
      </section>

      <section className="relative px-4 pb-12 sm:px-8">
        <div className="mx-auto grid max-w-5xl items-center gap-9 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduce ? 0.15 : 0.8 }} className="text-center lg:text-left">
            <p className="eyebrow text-primary/45">The favourite · a portrait I never get tired of</p>
            <h2 className="mt-4 text-balance font-display text-[2.2rem] leading-[1.02] text-primary sm:text-[3rem]">
              Of every beautiful thing I could look at,
              <span className="block font-script text-[1.18em] leading-[1.08] text-[#8A3B59]">I keep coming back to you.</span>
            </h2>
            <Ornament className="mt-5 lg:!justify-start" tone="rose" />
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink/65 lg:mx-0">{content.beauty.message}</p>
            <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-ink/55">
              The penguin and the dolphin — the two names I keep for you — held here in gold, like a favourite portrait.
            </p>
            {favouritePhoto && (
              <button type="button" onClick={() => openPhoto(favouritePhoto)} className="btn-primary mt-6">
                <Expand className="h-4 w-4 text-gold" aria-hidden="true" /> Open this portrait
              </button>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduce ? 0.15 : 1 }} className="relative mx-auto w-full max-w-[27rem]">
            {favouritePhoto ? (
              <>
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[114%] w-[114%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.38),rgba(214,180,119,0.13)_45%,transparent_69%)] blur-2xl animate-glow-pulse" />
                <div aria-hidden="true" className="absolute -inset-4 rounded-[2.3rem] border border-gold/35" />
                <div aria-hidden="true" className="absolute -inset-8 rounded-[2.8rem] border border-dashed border-gold/25 animate-slow-rotate" />
                <button type="button" onClick={() => openPhoto(favouritePhoto)} aria-label={`Open the favourite portrait: ${favouritePhoto.caption || 'favourite artwork'}`} className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[2rem] border border-gold/60 bg-[#1D0812] p-2.5 text-left shadow-[0_45px_100px_-35px_rgba(0,0,0,0.9)]">
                  <span className="relative block h-full w-full overflow-hidden rounded-[1.55rem]">
                    <ArtImage src={favouritePhoto.url} alt={favouritePhoto.caption || 'A favourite artwork'} eager sizes="(min-width: 1024px) 430px, 90vw" className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]" />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,rgba(22,6,15,0.86)_100%)]" />
                    <span className="absolute inset-x-5 bottom-5 text-center sm:bottom-7">
                      <span className="block font-script text-[2rem] leading-none text-gold sm:text-[2.5rem]">{content.people.herName}</span>
                      <span className="mx-auto mt-2 block max-w-xs font-display text-[1.02rem] italic leading-snug text-ivory/85">{favouritePhoto.caption || 'My favourite view in the whole universe'}</span>
                    </span>
                    <span aria-hidden="true" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-gold/35 bg-secondary/70 text-gold opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </span>
                </button>
              </>
            ) : (
              <div className="flex aspect-[3/4] w-full items-center justify-center rounded-[2rem] border border-dashed border-primary/25 bg-white/40 text-center">
                <p className="max-w-xs p-6 font-display text-xl text-primary/65">A favourite portrait will live here.</p>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {portraitList.length > 0 && (
        <section className="relative px-4 pb-14 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-primary/45">A moving gallery</p>
                <h2 className="mt-2 font-display text-[2rem] leading-none text-primary sm:text-[2.5rem]">Every angle, every light.</h2>
                <p className="mt-2 font-script text-[1.7rem] leading-tight text-[#8A3B59]">swipe gently, stay as long as you like</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Previous photographs" className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/20 bg-white/60 text-primary transition-colors hover:border-primary hover:bg-primary hover:text-ivory">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => scrollCarousel(1)} aria-label="Next photographs" className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/20 bg-white/60 text-primary transition-colors hover:border-primary hover:bg-primary hover:text-ivory">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <div ref={carouselRef} aria-label="Photograph carousel" className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-5 pt-1 sm:gap-6">
            {portraitList.map((photo, index) => (
              <button key={photo.id} type="button" onClick={() => openPhoto(photo)} aria-label={`Open carousel photograph ${index + 1}: ${photo.caption || 'untitled photograph'}`} className="group relative w-[80vw] max-w-[22rem] shrink-0 snap-center overflow-hidden rounded-[1.6rem] border border-white/60 bg-[#2A0C1B] text-left shadow-card outline-none transition-transform duration-500 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-gold sm:w-[22rem]">
                <span className="relative block aspect-[4/5] w-full overflow-hidden">
                  <ArtImage src={photo.url} alt={photo.caption || 'A photograph'} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#16060E]/90 via-[#16060E]/15 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-gold/30 bg-secondary/65 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-gold/85 backdrop-blur">
                    {index === 0 ? 'The favourite' : `Portrait ${String(index + 1).padStart(2, '0')}`}
                  </span>
                  <span className="absolute inset-x-5 bottom-5 sm:bottom-6">
                    <span className="block font-display text-[1.4rem] leading-tight text-ivory sm:text-[1.6rem]">{photo.caption || 'A moment worth keeping'}</span>
                    <span className="mt-1.5 flex items-center justify-between gap-3">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-gold/70">{photo.date || 'For my favourite view'}</span>
                      <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-white/[0.06] text-gold"><Expand className="h-3.5 w-3.5" /></span>
                    </span>
                  </span>
                </span>
              </button>
            ))}
            <span className="w-1 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-center text-[10px] uppercase tracking-[0.18em] text-primary/40">Swipe sideways or use the arrows · tap a portrait to open it</p>
        </section>
      )}

      <ImageViewer photos={portraitList} index={viewerIndex} onClose={() => setViewerIndex(null)} onNavigate={setViewerIndex} />
    </div>
  );
}

export function MemoriesChapter() {
  const { content } = useContent();
  const [activeAlbum, setActiveAlbum] = useState('all');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const photos = content.photos;
  const albums = content.albums;
  const shown = useMemo(() => (activeAlbum === 'all' ? photos : photos.filter((photo) => photo.albumId === activeAlbum)), [activeAlbum, photos]);
  const activeAlbumInfo = albums.find((album) => album.id === activeAlbum) ?? null;

  const openPhoto = (photo: Photo) => {
    const index = shown.findIndex((item) => item.id === photo.id);
    if (index >= 0) setViewerIndex(index);
  };

  return (
    <div className="relative overflow-hidden text-primary">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(217,155,177,0.3),transparent_36%),radial-gradient(circle_at_90%_18%,rgba(214,180,119,0.3),transparent_36%)]" />
      <section className="relative px-5 pb-8 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-white/55 text-[#8A3B59] shadow-paper">
            <Camera className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-primary/50">Chapter XII · A handmade scrapbook</p>
          <h1 className="mt-3 text-balance font-display text-[2.4rem] leading-[0.96] text-primary sm:text-[3.7rem]">Our Little Collection of Memories</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-[#8A3B59] sm:text-[2.4rem]">a scrapbook waiting for its photographs</p>
          <Ornament className="mt-5" tone="rose" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            Polaroids, paper clips and handwritten captions — a scrapbook of small things worth keeping. Each frame holds a photograph chosen for this diary, with room for more as your collection grows.
          </p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => setActiveAlbum('all')} aria-pressed={activeAlbum === 'all'} className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.18em] transition-all', activeAlbum === 'all' ? 'border-primary bg-primary text-gold' : 'border-primary/15 bg-white/55 text-primary/65 hover:border-primary/40 hover:text-primary')}>
              All albums <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px]">{photos.length}</span>
            </button>
            {albums.map((album) => {
              const count = photos.filter((photo) => photo.albumId === album.id).length;
              const active = activeAlbum === album.id;
              return (
                <button key={album.id} type="button" onClick={() => setActiveAlbum(album.id)} aria-pressed={active} className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.18em] transition-all', active ? 'border-primary bg-primary text-gold' : 'border-primary/15 bg-white/55 text-primary/65 hover:border-primary/40 hover:text-primary')}>
                  {album.title} <span className={cn('rounded-full px-1.5 py-0.5 text-[9px]', active ? 'bg-gold/20 text-gold' : 'bg-primary/5 text-primary/50')}>{count}</span>
                </button>
              );
            })}
          </div>
          {activeAlbumInfo && <p className="mx-auto mt-4 max-w-2xl text-center text-[14.5px] leading-relaxed text-ink/60">{activeAlbumInfo.description}</p>}

          {shown.length === 0 ? (
            <div className="mt-9 rounded-[2rem] border border-dashed border-primary/20 bg-white/45 px-6 py-14 text-center">
              <Camera className="mx-auto h-8 w-8 text-accent" aria-hidden="true" />
              <h2 className="mt-4 font-display text-3xl text-primary">This album is waiting for its first photograph.</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/60">This album is waiting for its first photograph, or you can choose another album above.</p>
            </div>
          ) : (
            <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openPhoto(photo)}
                  aria-label={`Open photograph: ${photo.caption || 'untitled photograph'}`}
                  className={cn('group relative block w-full rounded-[0.4rem] border border-black/[0.06] bg-[#FFFDF9] p-3 pb-6 text-left shadow-[0_20px_45px_-24px_rgba(67,13,37,0.55)] outline-none transition-all duration-500 hover:z-10 hover:-translate-y-2 hover:rotate-0 hover:shadow-[0_32px_60px_-24px_rgba(67,13,37,0.55)] focus-visible:ring-2 focus-visible:ring-gold', ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1', 'rotate-1'][index % 6])}
                >
                  <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-1 bg-gold/40 shadow-sm" />
                  <span className="relative block aspect-square overflow-hidden rounded-[0.25rem] bg-[#2A0C1B]">
                    <ArtImage src={photo.url} alt={photo.caption || 'A photograph'} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <span aria-hidden="true" className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-secondary/80 text-gold opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </span>
                  <span className="mt-4 block px-1 text-center">
                    <span className="block font-hand text-[1.55rem] leading-[1.15] text-ink/85">{photo.caption || 'A moment worth keeping'}</span>
                    {photo.date && <span className="mt-1.5 block text-[9px] font-medium uppercase tracking-[0.2em] text-primary/40">{photo.date}</span>}
                  </span>
                </button>
              ))}
            </div>
          )}

          <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-ink/45">Only photographs shared for this scrapbook appear here. Private photographs stay behind the secret star door.</p>
        </div>
      </section>

      <ImageViewer photos={shown} index={viewerIndex} onClose={() => setViewerIndex(null)} onNavigate={setViewerIndex} />
    </div>
  );
}

const WAVE_BARS = Array.from({ length: 46 }, (_, index) => {
  const a = Math.abs(Math.sin(index * 0.62) * Math.cos(index * 0.27));
  const b = Math.abs(Math.sin(index * 0.21 + 1.3));
  return 18 + Math.round((a * 0.7 + b * 0.3) * 78);
});

export function VoiceChapter() {
  const { content } = useContent();
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrl = content.voice.audioUrl.trim();
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const playAudio = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    setError(null);
    if (audio.currentTime >= (audio.duration || Infinity) - 0.1) audio.currentTime = 0;
    audio.volume = volume;
    audio.muted = muted;
    void audio.play().catch(() => setError('Your browser needs one more tap on the play button to begin.'));
  };
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (playing) audio.pause();
    else playAudio();
  };
  const replay = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    playAudio();
  };
  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };
  const changeVolume = (value: number) => {
    setVolume(value);
    if (value > 0 && muted) setMuted(false);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = value;
      audio.muted = value === 0;
    }
  };
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  };

  return (
    <div className="relative overflow-hidden text-ivory">
      <Atmosphere variant="night" density={1.05} />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-24 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.16),transparent_68%)] blur-2xl" />
      <section className="relative px-5 pb-8 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-gold/5 text-gold shadow-glow">
            <Mic className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 text-gold/70">Chapter XIII · A personal letter, kept for your ears</p>
          <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.96] text-ivory sm:text-[3.9rem]">There’s Something I Want You to Hear</h1>
          <p className="mt-2 font-script text-[2rem] leading-tight text-gold sm:text-[2.4rem]">some words are meant to be heard</p>
          <Ornament className="mt-5" tone="gold" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/62">{content.voice.subtitle}</p>
        </div>
      </section>

      <section className="relative px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-3xl">
          {audioUrl && (
            <audio
              ref={audioRef}
              src={audioUrl}
              preload="metadata"
              onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
              onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => { setPlaying(false); setCurrentTime(audioRef.current?.duration ?? 0); }}
              onError={() => { setError('The voice recording could not be played. Please try again in a moment.'); setPlaying(false); }}
            />
          )}

          <article className="relative overflow-hidden rounded-[1.3rem] border border-gold/40 bg-[linear-gradient(160deg,#FFFBF5_0%,#F8EDE0_52%,#EFDCC6_100%)] px-6 py-10 text-primary shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] sm:px-12 sm:py-14">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-32 -translate-x-1/2 -rotate-1 bg-gold/45 shadow-sm" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1rem] border border-[#b98e4f]/25" />
            <div className="relative text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-primary/45">An audio letter · in your own voice</p>
              <h2 className="mt-3 font-display text-[2.2rem] leading-[1.02] text-primary sm:text-[2.9rem]">{content.voice.audioTitle}</h2>
              <Ornament className="mt-4" tone="rose" />
            </div>

            {audioUrl ? (
              <div className="relative mt-7">
                <div className="flex h-28 items-end justify-center gap-[3px] rounded-2xl border border-[#b98e4f]/25 bg-[#2A0C1B]/95 px-4 py-5 sm:h-32 sm:gap-1.5" aria-hidden="true">
                  {WAVE_BARS.map((height, index) => {
                    const passed = (index / WAVE_BARS.length) * 100 <= progress;
                    return (
                      <span
                        key={index}
                        className={cn('w-full max-w-[5px] flex-1 rounded-full transition-colors duration-300', passed ? 'bg-gradient-to-t from-[#D6B477] to-[#F4DCE5]' : 'bg-ivory/15', playing && 'eq-bar')}
                        style={{ height: `${height}%`, animationDelay: `${index * 0.035}s`, animationDuration: `${0.8 + (index % 5) * 0.14}s` }}
                      />
                    );
                  })}
                </div>
                <div className="relative mt-5">
                  <label htmlFor="diary-voice-progress" className="sr-only">Audio progress</label>
                  <input
                    id="diary-voice-progress"
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={Math.min(currentTime, duration || 0)}
                    onChange={(event) => seek(Number(event.target.value))}
                    disabled={!duration}
                    aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                    className="range-gold w-full"
                    style={{ background: `linear-gradient(to right, #D6B477 0%, #D6B477 ${progress}%, rgba(67,13,37,0.14) ${progress}%, rgba(67,13,37,0.14) 100%)` }}
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums tracking-[0.12em] text-primary/55">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration ? formatTime(duration) : 'Loading duration…'}</span>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause voice recording' : 'Play voice recording'} className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#8E2749] to-[#430D25] text-gold shadow-[0_0_40px_-10px_rgba(67,13,37,0.6)] transition-transform hover:scale-105">
                    {playing ? <Pause className="h-6 w-6" aria-hidden="true" /> : <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />}
                  </button>
                  <button type="button" onClick={replay} aria-label="Replay voice recording from the beginning" className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-white/55 text-primary transition-colors hover:bg-white">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute voice recording' : 'Mute voice recording'} aria-pressed={muted} className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-white/55 text-primary transition-colors hover:bg-white">
                    {muted || volume === 0 ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                  </button>
                  <label className="flex items-center gap-3 rounded-full border border-primary/15 bg-white/50 px-4 py-2.5">
                    <span className="text-[9px] uppercase tracking-[0.18em] text-primary/50">Volume</span>
                    <input type="range" min={0} max={100} value={Math.round((muted ? 0 : volume) * 100)} onChange={(event) => changeVolume(Number(event.target.value) / 100)} aria-label="Voice recording volume" className="range-gold w-24 sm:w-32" />
                  </label>
                </div>
                <p className="mt-5 text-center text-[11px] leading-relaxed text-primary/50">Press play whenever you are ready. Nothing starts until you choose to listen.</p>
                {error && <p role="alert" className="mx-auto mt-4 max-w-lg rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-center text-sm text-primary/80">{error}</p>}
              </div>
            ) : (
              <div className="relative mt-8 rounded-[1.5rem] border border-dashed border-[#b98e4f]/50 bg-white/35 px-5 py-10 text-center sm:px-10">
                <div className="mx-auto flex h-24 max-w-sm items-end justify-center gap-1.5 opacity-35" aria-hidden="true">
                  {WAVE_BARS.slice(0, 30).map((height, index) => (
                    <span key={index} className="w-full max-w-[5px] flex-1 rounded-full bg-primary/50" style={{ height: `${height}%` }} />
                  ))}
                </div>
                <span className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-white/60 text-[#8A5E2C]">
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mx-auto mt-4 max-w-xl text-balance font-display text-[1.55rem] leading-[1.25] text-primary sm:text-[1.8rem]">
                  “Some words are meant to be heard. Your personal audio letter will appear here.”
                </p>
                <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-ink/55">
                  {content.voice.placeholderNote}
                </p>
              </div>
            )}

            <div className="relative mt-8 text-center">
              <p className="font-script text-[1.9rem] leading-tight text-primary/70">
                “Some things look beautiful written down. Some things just need to be heard.”
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
