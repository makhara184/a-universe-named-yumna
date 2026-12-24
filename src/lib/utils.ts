import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ThemeColors } from '../types/content';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Prefix a site-local path with the deploy base ("/" or a sub-path such as "/a-universe-named-yumna/"). */
export function assetUrl(path: string): string {
  if (!path || !path.startsWith('/')) return path;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!base) return path;
  if (path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: string): boolean {
  return HEX_RE.test(value);
}

export function hexToRgbTriplet(hex: string, fallback = '67 13 37'): string {
  if (!HEX_RE.test(hex)) return fallback;
  const n = Number.parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export const themeVarMap: Record<keyof ThemeColors, string> = {
  primary: '--c-primary',
  secondary: '--c-secondary',
  accent: '--c-accent',
  blush: '--c-blush',
  gold: '--c-gold',
  ivory: '--c-ivory'
};

export function applyTheme(theme: ThemeColors): void {
  const root = document.documentElement;
  (Object.keys(themeVarMap) as Array<keyof ThemeColors>).forEach((key) => {
    const fallback = getComputedStyle(root).getPropertyValue(themeVarMap[key]).trim() || undefined;
    root.style.setProperty(themeVarMap[key], hexToRgbTriplet(theme[key], fallback));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && isHexColor(theme.primary)) meta.setAttribute('content', theme.primary);
}

export function parseParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function parseStanzas(text: string): string[][] {
  return parseParagraphs(text).map((stanza) => stanza.split('\n').map((line) => line.trimEnd()));
}

export function scrollToTop(): void {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
