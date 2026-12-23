import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import { AmbientSynth } from '../lib/ambientSynth';
import { useContent } from './ContentContext';

interface MusicContextValue {
  playing: boolean;
  muted: boolean;
  volume: number;
  error: string | null;
  trackTitle: string;
  trackArtist: string;
  hasCustomTrack: boolean;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => void;
  toggleMute: () => void;
  setVolume: (value: number) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const VOLUME_KEY = 'yumna-music-volume';
const MUTE_KEY = 'yumna-music-muted';

function readNumber(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
  } catch {
    return fallback;
  }
}

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function persist(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private browsing may block storage. Sound still works.
  }
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const { content } = useContent();
  const trackUrl = content.music.url.trim();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(() => readBoolean(MUTE_KEY, false));
  const [volume, setVolumeState] = useState(() => readNumber(VOLUME_KEY, 0.55));
  const [error, setError] = useState<string | null>(null);

  const synthRef = useRef<AmbientSynth | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingRef = useRef(false);
  const mutedRef = useRef(muted);
  const volumeRef = useRef(volume);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const disposeSources = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.dispose();
      synthRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
    playingRef.current = false;
  }, []);

  // If the custom track changes, start fresh with the new source.
  useEffect(() => {
    disposeSources();
    setPlaying(false);
    setError(null);
    return disposeSources;
  }, [trackUrl, disposeSources]);

  const play = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      if (trackUrl) {
        if (!audioRef.current) {
          const audio = new Audio(trackUrl);
          audio.loop = true;
          audio.preload = 'auto';
          audio.addEventListener('error', () => {
            playingRef.current = false;
            setPlaying(false);
            setError('The music could not be played. Please try again in a moment.');
          });
          audioRef.current = audio;
        }
        const audio = audioRef.current;
        audio.volume = volumeRef.current;
        audio.muted = mutedRef.current;
        await audio.play();
        playingRef.current = true;
        setPlaying(true);
      } else {
        if (!synthRef.current) synthRef.current = new AmbientSynth();
        synthRef.current.setVolume(volumeRef.current);
        synthRef.current.setMuted(mutedRef.current);
        await synthRef.current.start();
        playingRef.current = true;
        setPlaying(true);
      }
    } catch (err) {
      playingRef.current = false;
      setPlaying(false);
      const message = err instanceof Error ? err.message : '';
      setError(
        message.toLowerCase().includes('not supported')
          ? 'Your browser does not support background sound. The site works fully without it.'
          : 'Sound could not start. Tap play once more to allow audio.'
      );
    }
  }, [trackUrl]);

  const pause = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    if (synthRef.current) synthRef.current.pause();
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (playingRef.current) pause();
    else void play();
  }, [pause, play]);

  const toggleMute = useCallback(() => {
    setMuted((previous) => {
      const next = !previous;
      persist(MUTE_KEY, String(next));
      if (synthRef.current) synthRef.current.setMuted(next);
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const setVolume = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setVolumeState(next);
    persist(VOLUME_KEY, String(next));
    if (synthRef.current) synthRef.current.setVolume(next);
    if (audioRef.current) audioRef.current.volume = next;
  }, []);

  const value = useMemo<MusicContextValue>(
    () => ({
      playing,
      muted,
      volume,
      error,
      trackTitle: content.music.title || 'Winter Sky',
      trackArtist: content.music.artist || 'A quiet ambient interlude',
      hasCustomTrack: Boolean(trackUrl),
      play,
      pause,
      toggle,
      toggleMute,
      setVolume
    }),
    [playing, muted, volume, error, content.music.title, content.music.artist, trackUrl, play, pause, toggle, toggleMute, setVolume]
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic(): MusicContextValue {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used inside MusicProvider');
  return context;
}
