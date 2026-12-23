import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LockKeyhole,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useNoIndex } from '../hooks/useNoIndex';
import {
  ApiError,
  adminSecretGet,
  adminSecretSave,
  checkIsAdmin,
  getAdminSession,
  loadSiteContent,
  onAdminAuthChange,
  saveSiteContent,
  signInAdmin,
  signOutAdmin,
  uploadMedia,
  type UploadKind
} from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { makeId, cn } from '../lib/utils';
import type {
  GiftType,
  Photo,
  SecretContent,
  SiteContent,
  ThemeColors,
  TimelineMilestone,
  WordKind
} from '../types/content';

type TabId = 'basics' | 'photos' | 'words' | 'worlds' | 'audio' | 'secret';
type Patch = (mutator: (draft: SiteContent) => void) => void;

const tabs: Array<{ id: TabId; label: string }> = [
  { id: 'basics', label: 'Basics & theme' },
  { id: 'photos', label: 'Photographs' },
  { id: 'words', label: 'Words & letters' },
  { id: 'worlds', label: 'Worlds & gifts' },
  { id: 'audio', label: 'Audio & music' },
  { id: 'secret', label: 'Secret page' }
];

const inputClass =
  'w-full rounded-xl border border-primary/15 bg-white/75 px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink/30 focus:border-accent focus:bg-white disabled:opacity-55';
const labelClass = 'mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-primary/55';
const fileClass =
  'block w-full cursor-pointer text-xs text-primary/55 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-[10px] file:font-medium file:uppercase file:tracking-[0.16em] file:text-gold hover:file:bg-secondary';

function cloneContent(content: SiteContent): SiteContent {
  return typeof structuredClone === 'function'
    ? structuredClone(content)
    : (JSON.parse(JSON.stringify(content)) as SiteContent);
}

function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className={labelClass}>{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] leading-relaxed text-ink/45">{hint}</span>}
    </label>
  );
}

function Panel({
  title,
  subtitle,
  count,
  children,
  defaultOpen = false
}: {
  title: string;
  subtitle?: string;
  count?: number;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group rounded-2xl border border-primary/10 bg-[#FFFAF4] shadow-paper">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <h3 className="font-display text-[1.5rem] leading-tight text-primary">
            {title}
            {typeof count === 'number' && <span className="ml-2 align-middle text-sm font-sans text-primary/40">({count})</span>}
          </h3>
          {subtitle && <p className="mt-1 text-xs leading-relaxed text-ink/50">{subtitle}</p>}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/15 text-primary transition-transform duration-300 group-open:rotate-180">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </span>
      </summary>
      <div className="border-t border-primary/10 p-4 sm:p-6">{children}</div>
    </details>
  );
}

function ItemDetails({ title, meta, onRemove, children }: { title: string; meta?: string; onRemove?: () => void; children: ReactNode }) {
  return (
    <details className="group/item rounded-xl border border-primary/10 bg-white/50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-primary">{title}</span>
          {meta && <span className="mt-0.5 block text-[10px] uppercase tracking-[0.14em] text-primary/40">{meta}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {onRemove && (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onRemove();
              }}
              aria-label={`Remove ${title}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-primary/40 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <ChevronDown className="mr-1 h-4 w-4 text-primary/40 transition-transform group-open/item:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      <div className="space-y-4 border-t border-primary/10 p-4">{children}</div>
    </details>
  );
}

// ---------------------------------------------------------------------------
// Setup + login
// ---------------------------------------------------------------------------

function SetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-wine-ornament px-5 py-16 text-ivory">
      <div className="w-full max-w-2xl rounded-[2rem] border border-gold/25 bg-white/[0.045] p-6 backdrop-blur-md sm:p-10">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
          <LockKeyhole className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 text-gold/75">Private editor · one-time setup</p>
        <h1 className="mt-3 font-display text-[2.5rem] leading-none text-ivory sm:text-[3rem]">Connect your secure backend.</h1>
        <p className="mt-4 text-sm leading-relaxed text-ivory/65">
          The public site already works with its built-in content. To sign in and save your own words and photographs, connect a Supabase project. Nothing here is faked: the editor unlocks only with a real administrator account.
        </p>
        <ol className="mt-6 space-y-3 text-sm leading-relaxed text-ivory/75">
          <li><strong className="text-gold">1.</strong> Create a free project at supabase.com, then run <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-gold">supabase/schema.sql</code> in the SQL Editor.</li>
          <li><strong className="text-gold">2.</strong> In Authentication → Users, add your email and password. In SQL Editor, add your account to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-gold">public.admins</code> (the SQL is at the bottom of the schema file).</li>
          <li><strong className="text-gold">3.</strong> Copy <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-gold">.env.example</code> to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-gold">.env.local</code>, fill in the four values from Supabase, then restart or redeploy.</li>
        </ol>
        <p className="mt-5 rounded-xl border border-gold/20 bg-gold/[0.06] p-4 text-xs leading-relaxed text-ivory/55">
          The full guide, including deployment and the secret page, is in <code className="text-gold">README.md</code>.
        </p>
        <Link to="/" className="btn-light mt-6 !min-h-11 !px-5 !text-[10px]">Back to the universe</Link>
      </div>
    </div>
  );
}

function LoginScreen({ onSignedIn }: { onSignedIn: (session: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await signInAdmin(email.trim(), password);
      onSignedIn(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-wine-ornament px-5 py-16 text-ivory">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.16),transparent_65%)] blur-2xl" />
      <form onSubmit={submit} noValidate className="relative w-full max-w-md rounded-[2rem] border border-gold/25 bg-white/[0.045] p-6 shadow-card backdrop-blur-md sm:p-9">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
          <LockKeyhole className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 text-gold/75">Private editor</p>
        <h1 className="mt-3 font-display text-[2.4rem] leading-none text-ivory">Keeper’s Studio</h1>
        <p className="mt-3 text-sm leading-relaxed text-ivory/60">Sign in to update the words, photographs, music, and secret door.</p>
        <div className="mt-6 space-y-4 text-left">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-gold/75">Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="min-h-12 w-full rounded-xl border border-gold/25 bg-secondary/55 px-4 text-sm text-ivory outline-none placeholder:text-ivory/30 focus:border-gold" placeholder="you@example.com" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-gold/75">Password</span>
            <input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-12 w-full rounded-xl border border-gold/25 bg-secondary/55 px-4 text-sm text-ivory outline-none placeholder:text-ivory/30 focus:border-gold" placeholder="Your admin password" />
          </label>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-ivory/85">{error}</p>}
        <button type="submit" disabled={busy} className="btn-gold mt-6 w-full disabled:cursor-wait disabled:opacity-70">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LockKeyhole className="h-4 w-4" aria-hidden="true" />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <Link to="/" className="mt-5 inline-flex min-h-10 items-center text-[10px] uppercase tracking-[0.2em] text-ivory/45 transition-colors hover:text-gold">← Back to the universe</Link>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: basics
// ---------------------------------------------------------------------------

const colorFields: Array<{ key: keyof ThemeColors; label: string }> = [
  { key: 'primary', label: 'Primary · deep burgundy' },
  { key: 'secondary', label: 'Secondary · midnight wine' },
  { key: 'accent', label: 'Accent · dusty rose' },
  { key: 'blush', label: 'Soft pink' },
  { key: 'gold', label: 'Champagne gold' },
  { key: 'ivory', label: 'Background · warm ivory' }
];

function BasicsTab({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  return (
    <div className="space-y-5">
      <Panel title="Her and me" subtitle="Names and birthday details used across the site." defaultOpen>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Her name"><input className={inputClass} value={draft.people.herName} onChange={(e) => patch((d) => { d.people.herName = e.target.value; })} /></Field>
          <Field label="Her birthday"><input type="date" className={inputClass} value={draft.people.herBirthday} onChange={(e) => patch((d) => { d.people.herBirthday = e.target.value; })} /></Field>
          <Field label="Her birth time"><input className={inputClass} value={draft.people.herBirthTime} onChange={(e) => patch((d) => { d.people.herBirthTime = e.target.value; })} placeholder="6:00 AM" /></Field>
          <Field label="Your display name" hint="Shown on your star and birthday card."><input className={inputClass} value={draft.people.myName} onChange={(e) => patch((d) => { d.people.myName = e.target.value; })} /></Field>
          <Field label="Your birthday"><input type="date" className={inputClass} value={draft.people.myBirthday} onChange={(e) => patch((d) => { d.people.myBirthday = e.target.value; })} /></Field>
          <Field label="Your birth time"><input className={inputClass} value={draft.people.myBirthTime} onChange={(e) => patch((d) => { d.people.myBirthTime = e.target.value; })} placeholder="5:15 PM" /></Field>
        </div>
      </Panel>

      <Panel title="Homepage words" subtitle="The hero, the main letter, and the site tagline." defaultOpen>
        <div className="space-y-4">
          <Field label="Site name"><input className={inputClass} value={draft.meta.siteName} onChange={(e) => patch((d) => { d.meta.siteName = e.target.value; })} /></Field>
          <Field label="Tagline"><textarea rows={2} className={inputClass} value={draft.meta.tagline} onChange={(e) => patch((d) => { d.meta.tagline = e.target.value; })} /></Field>
          <Field label="Hero heading" hint="Her name is automatically styled in gold script wherever it appears."><input className={inputClass} value={draft.hero.title} onChange={(e) => patch((d) => { d.hero.title = e.target.value; })} /></Field>
          <Field label="Hero supporting text"><textarea rows={2} className={inputClass} value={draft.hero.subtitle} onChange={(e) => patch((d) => { d.hero.subtitle = e.target.value; })} /></Field>
          <Field label="Hero photograph" hint="Choose the portrait shown in the homepage frame. Upload new photos in the Photographs tab.">
            <select className={inputClass} value={draft.hero.photoId} onChange={(e) => patch((d) => { d.hero.photoId = e.target.value; })}>
              <option value="">— No photograph —</option>
              {draft.photos.map((photo) => <option key={photo.id} value={photo.id}>{photo.caption || photo.id}{photo.placeholder ? ' (placeholder)' : ''}</option>)}
            </select>
          </Field>
          <Field label="Letter title"><input className={inputClass} value={draft.hero.letterTitle} onChange={(e) => patch((d) => { d.hero.letterTitle = e.target.value; })} /></Field>
          <Field label="Letter from your heart" hint="This is typed out on the homepage. Leave a blank line between paragraphs."><textarea rows={12} className={inputClass} value={draft.hero.letter} onChange={(e) => patch((d) => { d.hero.letter = e.target.value; })} /></Field>
        </div>
      </Panel>

      <Panel title="Mother’s chapter" subtitle="The floral letter in chapter three. Keep it sincere and do not invent meetings or memories.">
        <div className="space-y-4">
          <Field label="Chapter title"><input className={inputClass} value={draft.mother.title} onChange={(e) => patch((d) => { d.mother.title = e.target.value; })} /></Field>
          <Field label="Subtitle"><textarea rows={2} className={inputClass} value={draft.mother.subtitle} onChange={(e) => patch((d) => { d.mother.subtitle = e.target.value; })} /></Field>
          <Field label="Letter to her mother" hint="Leave a blank line between paragraphs. The first short line becomes the greeting."><textarea rows={14} className={inputClass} value={draft.mother.letter} onChange={(e) => patch((d) => { d.mother.letter = e.target.value; })} /></Field>
          <Field label="Closing line" hint="Shown above the TURN THE PAGE button at the end of the letter."><textarea rows={2} className={inputClass} value={draft.mother.closing} onChange={(e) => patch((d) => { d.mother.closing = e.target.value; })} /></Field>
          <Field label="Signature label"><input className={inputClass} value={draft.mother.signature} onChange={(e) => patch((d) => { d.mother.signature = e.target.value; })} /></Field>
        </div>
      </Panel>

      <Panel title="Theme colours" subtitle="Changes apply everywhere the moment you press Save." >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colorFields.map((field) => (
            <Field key={field.key} label={field.label}>
              <span className="flex items-center gap-3">
                <input type="color" value={draft.theme[field.key]} onChange={(e) => patch((d) => { d.theme[field.key] = e.target.value; })} className="h-11 w-14 cursor-pointer rounded-lg border border-primary/15 bg-white p-1" aria-label={field.label} />
                <input className={inputClass} value={draft.theme[field.key]} onChange={(e) => patch((d) => { d.theme[field.key] = e.target.value; })} pattern="^#[0-9a-fA-F]{6}$" />
              </span>
            </Field>
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-ink/45">Use six-digit hex values such as #430D25. Unusual colours may reduce readability; preview the site after saving.</p>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: photographs
// ---------------------------------------------------------------------------

function PhotosTab({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runImageUpload = async (file: File, onDone: (result: { url: string; path: string }) => void) => {
    setError(null);
    setUploading(true);
    try {
      const result = await uploadMedia(file, { kind: 'image', folder: 'photos' });
      onDone(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addPhoto = (file: File) => {
    void runImageUpload(file, (result) => {
      patch((d) => {
        const albumId = d.albums[0]?.id ?? '';
        const newPhoto: Photo = {
          id: makeId('photo'),
          url: result.url,
          caption: 'A new photograph',
          date: '',
          note: '',
          albumId,
          placeholder: false,
          beauty: true,
          favorite: false
        };
        d.photos.unshift(newPhoto);
        if (!d.hero.photoId) d.hero.photoId = newPhoto.id;
        if (!d.beauty.favouritePhotoId) d.beauty.favouritePhotoId = newPhoto.id;
      });
    });
  };

  const removePhoto = (index: number) => {
    patch((d) => {
      const [removed] = d.photos.splice(index, 1);
      if (!removed) return;
      if (d.hero.photoId === removed.id) d.hero.photoId = d.photos[0]?.id ?? '';
      if (d.beauty.favouritePhotoId === removed.id) {
        d.beauty.favouritePhotoId = d.photos.find((photo) => photo.beauty)?.id ?? d.photos[0]?.id ?? '';
      }
    });
  };

  const setFavourite = (photoId: string) => {
    patch((d) => {
      d.photos.forEach((photo) => { photo.favorite = photo.id === photoId; });
      d.beauty.favouritePhotoId = photoId;
    });
  };

  return (
    <div className="space-y-5">
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <Panel title="Upload a new photograph" subtitle="Images are resized and converted to WebP in your browser, then stored in the public “media” bucket of your Supabase project." defaultOpen>
        <div className="rounded-xl border border-dashed border-gold/50 bg-white/45 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 font-display text-xl text-primary"><ImagePlus className="h-5 w-5 text-accent" aria-hidden="true" /> Add a photograph</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/50">JPG, PNG, WebP, or GIF, up to 20 MB. New photographs are public and appear in the gallery unless you remove them.</p>
            </div>
            <label className={cn('btn-primary cursor-pointer !min-h-11 !px-5 !text-[10px]', uploading && 'pointer-events-none opacity-60')}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4 text-gold" aria-hidden="true" />}
              {uploading ? 'Uploading…' : 'Choose image'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) addPhoto(file); }} />
            </label>
          </div>
          <p className="mt-4 rounded-lg border border-primary/10 bg-white/60 px-3 py-2 text-[11px] leading-relaxed text-ink/50">
            <strong className="font-medium text-primary">Privacy:</strong> anything you upload here can be seen by anyone with the site link. For private photographs, use Private photographs in the Secret page tab instead.
          </p>
        </div>
      </Panel>

      <Panel title="Beauty of You page" subtitle="Title, introduction, favourite photograph, and closing message.">
        <div className="space-y-4">
          <Field label="Page title"><input className={inputClass} value={draft.beauty.title} onChange={(e) => patch((d) => { d.beauty.title = e.target.value; })} /></Field>
          <Field label="Introduction"><textarea rows={4} className={inputClass} value={draft.beauty.subtitle} onChange={(e) => patch((d) => { d.beauty.subtitle = e.target.value; })} /></Field>
          <Field label="Favourite photograph" hint="This is the large cinematic portrait on The Beauty of You.">
            <select className={inputClass} value={draft.beauty.favouritePhotoId} onChange={(e) => patch((d) => { d.beauty.favouritePhotoId = e.target.value; })}>
              <option value="">— First available photograph —</option>
              {draft.photos.map((photo) => <option key={photo.id} value={photo.id}>{photo.caption || photo.id}</option>)}
            </select>
          </Field>
          <Field label="Message beside the favourite portrait"><textarea rows={3} className={inputClass} value={draft.beauty.message} onChange={(e) => patch((d) => { d.beauty.message = e.target.value; })} /></Field>
        </div>
      </Panel>

      <Panel title="Albums" subtitle="Albums group photographs in the Memory Gallery." >
        <div className="space-y-3">
          {draft.albums.map((album, index) => (
            <div key={album.id} className="grid gap-3 rounded-xl border border-primary/10 bg-white/55 p-4 sm:grid-cols-[1fr_1.6fr_auto] sm:items-end">
              <Field label={`Album ${index + 1} title`}><input className={inputClass} value={album.title} onChange={(e) => patch((d) => { d.albums[index].title = e.target.value; })} /></Field>
              <Field label="Description"><input className={inputClass} value={album.description} onChange={(e) => patch((d) => { d.albums[index].description = e.target.value; })} /></Field>
              <button type="button" disabled={draft.albums.length <= 1} onClick={() => patch((d) => { d.albums.splice(index, 1); const fallback = d.albums[0]?.id ?? ''; d.photos.forEach((photo) => { if (photo.albumId === album.id) photo.albumId = fallback; }); })} aria-label={`Remove album ${album.title}`} className="flex h-11 w-11 items-center justify-center rounded-full text-primary/40 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-25"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          ))}
          <button type="button" onClick={() => patch((d) => { d.albums.push({ id: makeId('album'), title: 'New album', description: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add album</button>
        </div>
      </Panel>

      <Panel title="All photographs" subtitle="Replace images, edit captions and dates, and choose where each photograph appears." count={draft.photos.length}>
        <div className="space-y-3">
          {draft.photos.map((photo, index) => (
            <details key={photo.id} className="group/photo rounded-xl border border-primary/10 bg-white/50">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden">
                <span className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-primary/10 bg-blush/40">
                  {photo.url ? <img src={photo.url} alt="" className="h-full w-full object-cover" loading="lazy" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-primary">{photo.caption || 'Untitled photograph'}</span>
                  <span className="mt-0.5 flex flex-wrap gap-1.5 text-[9px] uppercase tracking-[0.14em] text-primary/45">
                    {photo.placeholder && <span className="rounded-full bg-gold/20 px-2 py-0.5">Placeholder</span>}
                    {draft.beauty.favouritePhotoId === photo.id && <span className="rounded-full bg-primary px-2 py-0.5 text-gold">Favourite</span>}
                    {draft.hero.photoId === photo.id && <span className="rounded-full bg-accent/25 px-2 py-0.5">Hero</span>}
                    {photo.beauty && <span className="rounded-full bg-blush px-2 py-0.5">Beauty page</span>}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-primary/40 transition-transform group-open/photo:rotate-180" aria-hidden="true" />
              </summary>
              <div className="space-y-4 border-t border-primary/10 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Caption" className="sm:col-span-2"><input className={inputClass} value={photo.caption} onChange={(e) => patch((d) => { d.photos[index].caption = e.target.value; })} /></Field>
                  <Field label="Date or small label" hint="Optional, e.g. “January 2026”. Do not add a memory you have not shared."><input className={inputClass} value={photo.date} onChange={(e) => patch((d) => { d.photos[index].date = e.target.value; })} /></Field>
                  <Field label="Album">
                    <select className={inputClass} value={photo.albumId} onChange={(e) => patch((d) => { d.photos[index].albumId = e.target.value; })}>
                      <option value="">— No album —</option>
                      {draft.albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}
                    </select>
                  </Field>
                  <Field label="Personal note" hint="Shown below the caption in the full-screen viewer." className="sm:col-span-2"><textarea rows={2} className={inputClass} value={photo.note} onChange={(e) => patch((d) => { d.photos[index].note = e.target.value; })} /></Field>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => patch((d) => { d.hero.photoId = photo.id; })} className={cn('btn !min-h-10 border px-4 !text-[9px]', draft.hero.photoId === photo.id ? 'border-primary bg-primary text-gold' : 'border-primary/15 text-primary/65 hover:border-primary/40')}>Homepage portrait</button>
                  <button type="button" onClick={() => setFavourite(photo.id)} className={cn('btn !min-h-10 border px-4 !text-[9px]', draft.beauty.favouritePhotoId === photo.id ? 'border-primary bg-primary text-gold' : 'border-primary/15 text-primary/65 hover:border-primary/40')}>Favourite portrait</button>
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-primary/15 px-4 text-[9px] uppercase tracking-[0.16em] text-primary/65">
                    <input type="checkbox" checked={photo.beauty} onChange={(e) => patch((d) => { d.photos[index].beauty = e.target.checked; })} className="h-4 w-4 accent-[#430D25]" /> Beauty page
                  </label>
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-primary/15 px-4 text-[9px] uppercase tracking-[0.16em] text-primary/65">
                    <input type="checkbox" checked={photo.placeholder} onChange={(e) => patch((d) => { d.photos[index].placeholder = e.target.checked; })} className="h-4 w-4 accent-[#430D25]" /> Still a placeholder
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <Field label="Replace this image" hint="The old image stays in storage; the page switches to the new upload.">
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} className={fileClass} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void runImageUpload(file, (result) => { patch((d) => { d.photos[index].url = result.url; d.photos[index].placeholder = false; }); }); }} />
                  </Field>
                  <button type="button" onClick={() => removePhoto(index)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-red-200 px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-red-700 transition-colors hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove photo</button>
                </div>
              </div>
            </details>
          ))}
          {draft.photos.length === 0 && <p className="rounded-xl border border-dashed border-primary/15 p-6 text-center text-sm text-ink/50">No photographs yet. Upload one above.</p>}
        </div>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: words
// ---------------------------------------------------------------------------

function NoteListEditor({ draft, patch, kind, title, subtitle }: { draft: SiteContent; patch: Patch; kind: 'charms' | 'unexplained' | 'thoughts'; title: string; subtitle: string }) {
  const list = draft.library[kind];
  return (
    <Panel title={title} subtitle={subtitle} count={list.length}>
      <div className="space-y-3">
        {list.map((note, index) => (
          <ItemDetails key={note.id} title={note.title || 'Untitled'} meta={`Entry ${index + 1}`} onRemove={() => patch((d) => { d.library[kind].splice(index, 1); })}>
            <Field label="Title"><input className={inputClass} value={note.title} onChange={(e) => patch((d) => { d.library[kind][index].title = e.target.value; })} /></Field>
            <Field label="Writing"><textarea rows={4} className={inputClass} value={note.body} onChange={(e) => patch((d) => { d.library[kind][index].body = e.target.value; })} /></Field>
          </ItemDetails>
        ))}
        <button type="button" onClick={() => patch((d) => { d.library[kind].push({ id: makeId(kind), title: 'A new entry', body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add entry</button>
      </div>
    </Panel>
  );
}

function WordsTab({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  return (
    <div className="space-y-5">
      <Panel title="Thirty little pieces" subtitle="The interactive cards in “A Little Universe of Words” on the homepage." count={draft.words.length} defaultOpen>
        <div className="space-y-3">
          {draft.words.map((piece, index) => (
            <ItemDetails key={piece.id} title={`${String(index + 1).padStart(2, '0')} · ${piece.title || 'Untitled'}`} meta={`${piece.category} · ${piece.kind}`} onRemove={() => patch((d) => { d.words.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title"><input className={inputClass} value={piece.title} onChange={(e) => patch((d) => { d.words[index].title = e.target.value; })} /></Field>
                <Field label="Category"><input className={inputClass} value={piece.category} onChange={(e) => patch((d) => { d.words[index].category = e.target.value; })} /></Field>
                <Field label="Interaction" hint="Flip turns like a card, Expand opens in place, Reveal lifts a blur.">
                  <select className={inputClass} value={piece.kind} onChange={(e) => patch((d) => { d.words[index].kind = e.target.value as WordKind; })}>
                    <option value="flip">Flip</option>
                    <option value="expand">Expand</option>
                    <option value="reveal">Reveal</option>
                  </select>
                </Field>
              </div>
              <Field label="Writing" hint="Line breaks and blank lines are kept exactly as typed."><textarea rows={6} className={inputClass} value={piece.body} onChange={(e) => patch((d) => { d.words[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { const n = d.words.length + 1; d.words.push({ id: makeId('word'), title: 'A new little piece', category: 'Thoughtful message', kind: (['flip', 'expand', 'reveal'] as WordKind[])[n % 3], body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add a piece</button>
        </div>
      </Panel>

      <Panel title="Poems written for you" subtitle="Each poem has its own reading page in the Library." count={draft.library.poems.length}>
        <div className="space-y-3">
          {draft.library.poems.map((poem, index) => (
            <ItemDetails key={poem.id} title={poem.title || 'Untitled poem'} meta={`Poem ${index + 1}`} onRemove={() => patch((d) => { d.library.poems.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title"><input className={inputClass} value={poem.title} onChange={(e) => patch((d) => { d.library.poems[index].title = e.target.value; })} /></Field>
                <Field label="Subtitle"><input className={inputClass} value={poem.subtitle} onChange={(e) => patch((d) => { d.library.poems[index].subtitle = e.target.value; })} /></Field>
              </div>
              <Field label="Poem" hint="Leave a blank line between stanzas. Each new line becomes its own verse line."><textarea rows={9} className={inputClass} value={poem.body} onChange={(e) => patch((d) => { d.library.poems[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.library.poems.push({ id: makeId('poem'), title: 'A new poem', subtitle: '', body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add poem</button>
        </div>
      </Panel>

      <Panel title="Letters from my heart" subtitle="Longer letters in the Library, each with its own page." count={draft.library.letters.length}>
        <div className="space-y-3">
          {draft.library.letters.map((letter, index) => (
            <ItemDetails key={letter.id} title={letter.title || 'Untitled letter'} meta={`Letter ${index + 1}`} onRemove={() => patch((d) => { d.library.letters.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title"><input className={inputClass} value={letter.title} onChange={(e) => patch((d) => { d.library.letters[index].title = e.target.value; })} /></Field>
                <Field label="Subtitle"><input className={inputClass} value={letter.subtitle} onChange={(e) => patch((d) => { d.library.letters[index].subtitle = e.target.value; })} /></Field>
              </div>
              <Field label="Letter" hint="Leave a blank line between paragraphs."><textarea rows={10} className={inputClass} value={letter.body} onChange={(e) => patch((d) => { d.library.letters[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.library.letters.push({ id: makeId('letter'), title: 'A new letter', subtitle: '', body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add letter</button>
        </div>
      </Panel>

      <NoteListEditor draft={draft} patch={patch} kind="charms" title="Little things that make you special" subtitle="Small details and habits; no invented memories." />
      <NoteListEditor draft={draft} patch={patch} kind="unexplained" title="Words I cannot explain" subtitle="New words and their definitions." />
      <NoteListEditor draft={draft} patch={patch} kind="thoughts" title="Beautiful thoughts about you" subtitle="Quiet reminders and observations." />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: worlds
// ---------------------------------------------------------------------------

const ifThemes: Array<{ value: SiteContent['ifYouWere'][number]['theme']; label: string }> = [
  { value: 'winter', label: 'Winter' }, { value: 'rose', label: 'Rose' }, { value: 'star', label: 'Star' }, { value: 'colour', label: 'Colour' },
  { value: 'song', label: 'Song' }, { value: 'moon', label: 'Moon' }, { value: 'dream', label: 'Dream' }, { value: 'place', label: 'Place' },
  { value: 'constellation', label: 'Constellation' }, { value: 'memory', label: 'Memory' }
];

const giftTypes: Array<{ value: GiftType; label: string }> = [
  { value: 'poem', label: 'Poem' }, { value: 'letter', label: 'Handwritten letter' }, { value: 'compliment', label: 'Compliment' },
  { value: 'photo', label: 'Photograph' }, { value: 'audio', label: 'Audio message' }, { value: 'mystery', label: 'Mystery surprise' }, { value: 'secret', label: 'Secret message' }
];

function ReasonsEditor({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  const [bulk, setBulk] = useState(() => draft.reasons.map((reason) => `${reason.category} | ${reason.text}`).join('\n'));
  const version = draft.meta.version;
  useEffect(() => {
    setBulk(draft.reasons.map((reason) => `${reason.category} | ${reason.text}`).join('\n'));
    // Only reset when a saved version is loaded, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const applyBulk = (value: string) => {
    setBulk(value);
    const parsed = value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const [categoryPart, ...rest] = line.split('|');
        const text = rest.join('|').trim();
        if (!text) return null;
        return { id: `reason-bulk-${index + 1}`, category: categoryPart.trim() || 'Her Light', text };
      })
      .filter((item): item is { id: string; category: string; text: string } => item !== null);
    patch((d) => { d.reasons = parsed; });
  };

  return (
    <Panel title="A Thousand Little Reasons" subtitle={`${draft.reasons.length} reasons in the draft. One per line, formatted as: Category | Reason`}>
      <Field label="Reasons list" hint="Keep at least 50 lines for the full experience. Categories can be anything, e.g. Her Heart, Her Mind, Her Smile, Her Presence, Her Strength, Her Light.">
        <textarea rows={16} className={cn(inputClass, 'font-mono text-xs leading-relaxed')} value={bulk} onChange={(e) => applyBulk(e.target.value)} spellCheck={false} />
      </Field>
      <p className="mt-3 text-[11px] text-ink/45">Changes update the draft immediately. Press Save at the top to publish them.</p>
    </Panel>
  );
}

function WorldsTab({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  return (
    <div className="space-y-5">
      <Panel title="If You Were…" subtitle="Ten cards and the poetic answers behind them." count={draft.ifYouWere.length}>
        <div className="space-y-3">
          {draft.ifYouWere.map((item, index) => (
            <ItemDetails key={item.id} title={item.prompt || 'Untitled card'} meta={item.theme} onRemove={() => patch((d) => { d.ifYouWere.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Card prompt"><input className={inputClass} value={item.prompt} onChange={(e) => patch((d) => { d.ifYouWere[index].prompt = e.target.value; })} /></Field>
                <Field label="Element / answer title"><input className={inputClass} value={item.element} onChange={(e) => patch((d) => { d.ifYouWere[index].element = e.target.value; })} /></Field>
                <Field label="Visual theme">
                  <select className={inputClass} value={item.theme} onChange={(e) => patch((d) => { d.ifYouWere[index].theme = e.target.value as SiteContent['ifYouWere'][number]['theme']; })}>
                    {ifThemes.map((theme) => <option key={theme.value} value={theme.value}>{theme.label}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Poetic answer"><textarea rows={6} className={inputClass} value={item.body} onChange={(e) => patch((d) => { d.ifYouWere[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.ifYouWere.push({ id: makeId('if'), prompt: 'If you were…', element: 'A new answer', theme: 'dream', body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add card</button>
        </div>
      </Panel>

      <Panel title="Open When…" subtitle="Twelve envelopes and their letters. Leave a blank line between paragraphs." count={draft.openWhen.length}>
        <div className="space-y-3">
          {draft.openWhen.map((letter, index) => (
            <ItemDetails key={letter.id} title={letter.label || 'Untitled envelope'} meta={letter.subtitle} onRemove={() => patch((d) => { d.openWhen.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Envelope label"><input className={inputClass} value={letter.label} onChange={(e) => patch((d) => { d.openWhen[index].label = e.target.value; })} /></Field>
                <Field label="Subtitle"><input className={inputClass} value={letter.subtitle} onChange={(e) => patch((d) => { d.openWhen[index].subtitle = e.target.value; })} /></Field>
              </div>
              <Field label="Letter"><textarea rows={9} className={inputClass} value={letter.body} onChange={(e) => patch((d) => { d.openWhen[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.openWhen.push({ id: makeId('open'), label: 'Open when…', subtitle: 'For a moment that needs it', body: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add envelope</button>
        </div>
      </Panel>

      <Panel title="The Garden of You" subtitle="Thirteen real flower photographs, each with a virtue, a colour, and a message." count={draft.garden.length}>
        <div className="space-y-3">
          {draft.garden.map((flower, index) => (
            <ItemDetails key={flower.id} title={flower.name || 'Untitled flower'} meta={flower.virtue} onRemove={() => patch((d) => { d.garden.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Flower name"><input className={inputClass} value={flower.name} onChange={(e) => patch((d) => { d.garden[index].name = e.target.value; })} /></Field>
                <Field label="Virtue"><input className={inputClass} value={flower.virtue} onChange={(e) => patch((d) => { d.garden[index].virtue = e.target.value; })} /></Field>
                <Field label="Petal colour">
                  <span className="flex items-center gap-3">
                    <input type="color" value={flower.color} onChange={(e) => patch((d) => { d.garden[index].color = e.target.value; })} className="h-11 w-14 cursor-pointer rounded-lg border border-primary/15 bg-white p-1" aria-label="Petal colour" />
                    <input className={inputClass} value={flower.color} onChange={(e) => patch((d) => { d.garden[index].color = e.target.value; })} />
                  </span>
                </Field>
              </div>
              <Field label="Photograph" hint="A path such as /images/flower-rose.jpg, or a photograph uploaded above."><input className={inputClass} value={flower.image ?? ''} onChange={(e) => patch((d) => { d.garden[index].image = e.target.value; })} /></Field>
              <Field label="Message"><textarea rows={5} className={inputClass} value={flower.message} onChange={(e) => patch((d) => { d.garden[index].message = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.garden.push({ id: makeId('flower'), name: 'A new flower', virtue: 'A new truth', color: '#D99BB1', image: '', message: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add flower</button>
        </div>
      </Panel>

      <ReasonsEditor draft={draft} patch={patch} />

      <Panel title="Gifts that have no price" subtitle="Seven wrapped surprises. Photo and audio gifts use your favourite photograph and voice recording." count={draft.gifts.length}>
        <div className="space-y-3">
          {draft.gifts.map((gift, index) => (
            <ItemDetails key={gift.id} title={gift.title || 'Untitled gift'} meta={`Gift ${index + 1} · ${gift.type}`} onRemove={() => patch((d) => { d.gifts.splice(index, 1); })}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Gift title"><input className={inputClass} value={gift.title} onChange={(e) => patch((d) => { d.gifts[index].title = e.target.value; })} /></Field>
                <Field label="Type / animation">
                  <select className={inputClass} value={gift.type} onChange={(e) => patch((d) => { d.gifts[index].type = e.target.value as GiftType; })}>
                    {giftTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                  </select>
                </Field>
                <Field label="Teaser on the box" className="sm:col-span-2"><input className={inputClass} value={gift.teaser} onChange={(e) => patch((d) => { d.gifts[index].teaser = e.target.value; })} /></Field>
              </div>
              <Field label="Surprise inside" hint="Poems and letters keep line breaks. My Voice and Photograph gifts show the uploaded voice note / favourite photo automatically."><textarea rows={7} className={inputClass} value={gift.content} onChange={(e) => patch((d) => { d.gifts[index].content = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.gifts.push({ id: makeId('gift'), title: 'A new gift', teaser: 'A little surprise', type: 'compliment', content: '' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add gift</button>
        </div>
      </Panel>

      <Panel title="Timeline of January" subtitle="The two birthdays are pre-filled. Add your own milestones whenever you are ready; never invent memories you do not share." count={draft.timeline.length}>
        <div className="space-y-3">
          {draft.timeline.map((item, index) => (
            <ItemDetails key={item.id} title={item.title || 'Untitled chapter'} meta={`${item.displayDate || 'No date label'} · ${item.type}`} onRemove={item.type === 'milestone' ? () => patch((d) => { d.timeline.splice(index, 1); }) : undefined}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title"><input className={inputClass} value={item.title} onChange={(e) => patch((d) => { d.timeline[index].title = e.target.value; })} /></Field>
                <Field label="Date label" hint="Shown on the card, e.g. “10 January 2005”."><input className={inputClass} value={item.displayDate} onChange={(e) => patch((d) => { d.timeline[index].displayDate = e.target.value; })} /></Field>
                <Field label="Sort date"><input type="date" className={inputClass} value={item.date} onChange={(e) => patch((d) => { d.timeline[index].date = e.target.value; })} /></Field>
                <Field label="Type">
                  <select className={inputClass} value={item.type} onChange={(e) => patch((d) => { d.timeline[index].type = e.target.value as TimelineMilestone['type']; })}>
                    <option value="birthday">Birthday</option>
                    <option value="milestone">Milestone</option>
                  </select>
                </Field>
                <Field label="Whose light?">
                  <select className={inputClass} value={item.person} onChange={(e) => patch((d) => { d.timeline[index].person = e.target.value as TimelineMilestone['person']; })}>
                    <option value="yumna">Yumna</option>
                    <option value="me">Me</option>
                    <option value="us">Us</option>
                  </select>
                </Field>
              </div>
              <Field label="Story"><textarea rows={4} className={inputClass} value={item.body} onChange={(e) => patch((d) => { d.timeline[index].body = e.target.value; })} /></Field>
            </ItemDetails>
          ))}
          <button type="button" onClick={() => patch((d) => { d.timeline.push({ id: makeId('milestone'), date: '', displayDate: '', title: 'A new chapter', body: '', type: 'milestone', person: 'us' }); })} className="btn-outline !min-h-11 !px-5 !text-[10px]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add milestone</button>
        </div>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: audio + music
// ---------------------------------------------------------------------------

function AudioUploadRow({ label, hint, url, accept, folder, kind, onUploaded, onRemove, error }: { label: string; hint: string; url: string; accept: string; folder: string; kind: UploadKind; onUploaded: (url: string) => void; onRemove: () => void; error: string | null }) {
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const handle = async (file: File) => {
    setBusy(true);
    setLocalError(null);
    try {
      const result = await uploadMedia(file, { kind, folder });
      onUploaded(result.url);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-xl border border-dashed border-gold/50 bg-white/45 p-5">
      <p className="font-display text-xl text-primary">{label}</p>
      <p className="mt-1 text-xs leading-relaxed text-ink/50">{hint}</p>
      {url && kind === 'audio' && (
        <div className="mt-4">
          <audio controls preload="metadata" src={url} className="w-full" />
          <button type="button" onClick={onRemove} className="mt-2 inline-flex min-h-10 items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-red-700 hover:underline"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove audio</button>
        </div>
      )}
      <label className={cn('btn-primary mt-4 cursor-pointer !min-h-11 !px-5 !text-[10px]', busy && 'pointer-events-none opacity-60')}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4 text-gold" aria-hidden="true" />}
        {busy ? 'Uploading…' : url ? 'Replace audio' : 'Upload audio'}
        <input type="file" accept={accept} className="sr-only" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void handle(file); }} />
      </label>
      {(localError || error) && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{localError || error}</p>}
    </div>
  );
}

function AudioTab({ draft, patch }: { draft: SiteContent; patch: Patch }) {
  return (
    <div className="space-y-5">
      <Panel title="My voice, just for you" subtitle="The dedicated audio letter and the voice-note gift use this recording." defaultOpen>
        <div className="space-y-4">
          <Field label="Audio letter title" hint="The big heading on the Voice page."><input className={inputClass} value={draft.voice.title} onChange={(e) => patch((d) => { d.voice.title = e.target.value; })} /></Field>
          <Field label="Subtitle"><textarea rows={2} className={inputClass} value={draft.voice.subtitle} onChange={(e) => patch((d) => { d.voice.subtitle = e.target.value; })} /></Field>
          <Field label="Player title"><input className={inputClass} value={draft.voice.audioTitle} onChange={(e) => patch((d) => { d.voice.audioTitle = e.target.value; })} /></Field>
          <Field label="Placeholder note" hint="Shown when no recording has been uploaded yet."><textarea rows={3} className={inputClass} value={draft.voice.placeholderNote} onChange={(e) => patch((d) => { d.voice.placeholderNote = e.target.value; })} /></Field>
          <AudioUploadRow label="Voice recording" hint="Upload your own voice as MP3, M4A, WAV, OGG, or WebM (max 20 MB). The site never generates or imitates your voice. This file is stored in the public “media” bucket so visitors can play it." url={draft.voice.audioUrl} accept="audio/*" folder="voice" kind="audio" onUploaded={(url) => patch((d) => { d.voice.audioUrl = url; })} onRemove={() => patch((d) => { d.voice.audioUrl = ''; })} error={null} />
        </div>
      </Panel>

      <Panel title="Background music" subtitle="Optional. Leave empty to use the soft in-browser ambient interlude." defaultOpen>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Track title"><input className={inputClass} value={draft.music.title} onChange={(e) => patch((d) => { d.music.title = e.target.value; })} /></Field>
            <Field label="Artist / description"><input className={inputClass} value={draft.music.artist} onChange={(e) => patch((d) => { d.music.artist = e.target.value; })} /></Field>
          </div>
          <AudioUploadRow label="Custom music track" hint="MP3, M4A, WAV, OGG, or WebM (max 20 MB). Stored publicly in the “media” bucket. Music never autoplays: it starts only after the visitor presses play or enters through the opening button." url={draft.music.url} accept="audio/*" folder="music" kind="audio" onUploaded={(url) => patch((d) => { d.music.url = url; })} onRemove={() => patch((d) => { d.music.url = ''; })} error={null} />
          <p className="text-[11px] leading-relaxed text-ink/45">When no custom track is uploaded, the music button plays “Winter Sky”, a gentle ambient pad synthesised in the visitor’s browser. No sound file is needed.</p>
        </div>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: secret page
// ---------------------------------------------------------------------------

function SecretTab({ token }: { token: string }) {
  const [secret, setSecret] = useState<SecretContent | null>(null);
  const [previews, setPreviews] = useState<Array<{ id: string; caption: string; url: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [contentBusy, setContentBusy] = useState(false);
  const [contentStatus, setContentStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminSecretGet(token);
      setSecret(data.content);
      setPreviews(data.photos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the private page.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateSecret = (mutator: (draft: SecretContent) => void) => {
    setSecret((previous) => {
      if (!previous) return previous;
      const next = cloneContent({ ...(previous as unknown as SiteContent) }) as unknown as SecretContent;
      mutator(next);
      return next;
    });
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordStatus(null);
    if (newPassword.length < 8) {
      setPasswordStatus({ ok: false, message: 'Use at least 8 characters. A short phrase is even better.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ ok: false, message: 'The two passwords do not match.' });
      return;
    }
    setPasswordBusy(true);
    try {
      await adminSecretSave(token, { action: 'password', password: newPassword });
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({ ok: true, message: 'Secret word updated. Only the new word will open the door.' });
    } catch (err) {
      setPasswordStatus({ ok: false, message: err instanceof Error ? err.message : 'Could not update the password.' });
    } finally {
      setPasswordBusy(false);
    }
  };

  const saveContent = async () => {
    if (!secret) return;
    setContentStatus(null);
    setContentBusy(true);
    try {
      await adminSecretSave(token, { action: 'content', content: secret });
      const data = await adminSecretGet(token);
      setSecret(data.content);
      setPreviews(data.photos);
      setContentStatus({ ok: true, message: 'Private page saved.' });
    } catch (err) {
      setContentStatus({ ok: false, message: err instanceof Error ? err.message : 'Could not save the private page.' });
    } finally {
      setContentBusy(false);
    }
  };

  const uploadPrivatePhoto = async (file: File) => {
    setUploadError(null);
    setUploading(true);
    try {
      const result = await uploadMedia(file, { kind: 'image', folder: 'private', visibility: 'private' });
      const id = makeId('private');
      updateSecret((draft) => { draft.privatePhotos.push({ id, path: result.path, caption: '' }); });
      setPreviews((previous) => [...previous, { id, caption: '', url: result.url }]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-primary/10 bg-[#FFFAF4] p-12 text-sm text-primary/60">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Loading private page…
      </div>
    );
  }

  if (error || !secret) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm leading-relaxed text-red-800">
        <p className="flex items-center gap-2 font-medium"><ShieldAlert className="h-4 w-4" aria-hidden="true" /> The private page settings could not be loaded.</p>
        <p className="mt-2">{error || 'Unknown error.'}</p>
        <p className="mt-3 text-xs text-red-700/75">This tab needs the serverless API. Use <code className="rounded bg-white/60 px-1">vercel dev</code> locally, or open the editor on your deployed Vercel site. Check that <code className="rounded bg-white/60 px-1">SUPABASE_SERVICE_ROLE_KEY</code> is set on the server.</p>
        <button type="button" onClick={() => void load()} className="btn-outline mt-4 !min-h-10 !px-4 !text-[10px]"><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Try again</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-gold/40 bg-[linear-gradient(160deg,#FFF8EF,#FBEDE7)] p-5 sm:p-6">
        <p className="flex items-center gap-2 font-display text-[1.6rem] text-primary"><LockKeyhole className="h-5 w-5 text-accent" aria-hidden="true" /> A real server-side door</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          The password is hashed with scrypt and stored only in the private <code className="rounded bg-primary/5 px-1">secret_config</code> table. Private words and private photographs never appear in the public site data, the sitemap, or the main navigation. The server checks the word before sending anything private.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ink/45">For best privacy, use a long phrase that only the two of you would guess, and never reuse another password.</p>
      </div>

      <Panel title="Change the secret word" subtitle="Minimum 8 characters; a short phrase is stronger." defaultOpen>
        <form onSubmit={savePassword} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="New secret word" className="sm:col-span-1">
            <span className="relative block">
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" className={cn(inputClass, 'pr-11')} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="A phrase only you would know" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-primary/45 hover:text-primary">
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </span>
          </Field>
          <Field label="Repeat the secret word"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" className={inputClass} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></Field>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={passwordBusy} className="btn-primary !min-h-11 !px-5 !text-[10px] disabled:opacity-60">
              {passwordBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LockKeyhole className="h-4 w-4 text-gold" aria-hidden="true" />}
              {passwordBusy ? 'Updating…' : 'Update secret word'}
            </button>
            {passwordStatus && <p role="status" className={cn('text-xs leading-relaxed', passwordStatus.ok ? 'text-emerald-700' : 'text-red-700')}>{passwordStatus.message}</p>}
          </div>
        </form>
      </Panel>

      <Panel title="Private words" subtitle="Only sent to a browser after the correct secret word is entered." defaultOpen>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Private letter title"><input className={inputClass} value={secret.letterTitle} onChange={(e) => updateSecret((d) => { d.letterTitle = e.target.value; })} /></Field>
            <Field label="Personal message title"><input className={inputClass} value={secret.messageTitle} onChange={(e) => updateSecret((d) => { d.messageTitle = e.target.value; })} /></Field>
          </div>
          <Field label="Private love letter"><textarea rows={12} className={inputClass} value={secret.letterBody} onChange={(e) => updateSecret((d) => { d.letterBody = e.target.value; })} /></Field>
          <Field label="Personal message"><textarea rows={5} className={inputClass} value={secret.messageBody} onChange={(e) => updateSecret((d) => { d.messageBody = e.target.value; })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Hidden poem title"><input className={inputClass} value={secret.poemTitle} onChange={(e) => updateSecret((d) => { d.poemTitle = e.target.value; })} /></Field>
            <Field label="Secret surprise title"><input className={inputClass} value={secret.surpriseTitle} onChange={(e) => updateSecret((d) => { d.surpriseTitle = e.target.value; })} /></Field>
          </div>
          <Field label="Hidden poem" hint="Leave a blank line between stanzas."><textarea rows={8} className={inputClass} value={secret.poemBody} onChange={(e) => updateSecret((d) => { d.poemBody = e.target.value; })} /></Field>
          <Field label="Secret birthday surprise"><textarea rows={5} className={inputClass} value={secret.surpriseBody} onChange={(e) => updateSecret((d) => { d.surpriseBody = e.target.value; })} /></Field>
          <Field label="Final personal note"><textarea rows={4} className={inputClass} value={secret.finalNote} onChange={(e) => updateSecret((d) => { d.finalNote = e.target.value; })} /></Field>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void saveContent()} disabled={contentBusy} className="btn-primary !min-h-11 !px-5 !text-[10px] disabled:opacity-60">
              {contentBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 text-gold" aria-hidden="true" />}
              {contentBusy ? 'Saving…' : 'Save private page'}
            </button>
            {contentStatus && <p role="status" className={cn('text-xs leading-relaxed', contentStatus.ok ? 'text-emerald-700' : 'text-red-700')}>{contentStatus.message}</p>}
          </div>
        </div>
      </Panel>

      <Panel title="Private photographs" subtitle="Stored in the private bucket. Only signed links, created after the password is accepted, can show them." count={secret.privatePhotos.length}>
        {uploadError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{uploadError}</p>}
        <div className="space-y-3">
          {secret.privatePhotos.map((photo) => {
            const preview = previews.find((item) => item.id === photo.id);
            return (
              <div key={photo.id} className="flex flex-col gap-4 rounded-xl border border-primary/10 bg-white/55 p-4 sm:flex-row sm:items-center">
                <span className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-primary/10 bg-blush/40">
                  {preview?.url ? <img src={preview.url} alt="" className="h-full w-full object-cover" loading="lazy" /> : null}
                </span>
                <div className="flex-1">
                  <Field label="Caption"><input className={inputClass} value={photo.caption} onChange={(e) => { const value = e.target.value; updateSecret((d) => { const target = d.privatePhotos.find((item) => item.id === photo.id); if (target) target.caption = value; }); setPreviews((previous) => previous.map((item) => item.id === photo.id ? { ...item, caption: value } : item)); }} /></Field>
                  <p className="mt-1.5 text-[10px] text-primary/40">Stored privately as {photo.path}</p>
                </div>
                <button type="button" onClick={() => { updateSecret((d) => { d.privatePhotos = d.privatePhotos.filter((item) => item.id !== photo.id); }); setPreviews((previous) => previous.filter((item) => item.id !== photo.id)); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-red-200 px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove</button>
              </div>
            );
          })}
          {secret.privatePhotos.length === 0 && <p className="text-sm text-ink/50">No private photographs yet.</p>}
          <label className={cn('btn-outline cursor-pointer !min-h-11 !px-5 !text-[10px]', uploading && 'pointer-events-none opacity-60')}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
            {uploading ? 'Uploading…' : 'Upload a private photograph'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void uploadPrivatePhoto(file); }} />
          </label>
          <p className="text-[11px] leading-relaxed text-ink/45">Uploads and removals here edit the draft. Press “Save private page” above to publish the changes. Removing a photograph from the list hides it from the page; the file stays in your private bucket.</p>
        </div>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

function Dashboard({ session, onSignOut }: { session: Session; onSignOut: () => void }) {
  const { content, loading, error: loadError, refresh } = useContent();
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<TabId>('basics');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const dirtyRef = useRef(false);

  useEffect(() => {
    if (!loading) setDraft(cloneContent(content));
  }, [loading, content]);

  const patch: Patch = useCallback((mutator) => {
    setDraft((previous) => {
      if (!previous) return previous;
      const next = cloneContent(previous);
      mutator(next);
      return next;
    });
    setSaveMessage(null);
  }, []);

  const dirty = useMemo(() => {
    if (!draft) return false;
    const value = JSON.stringify(draft) !== JSON.stringify(content);
    dirtyRef.current = value;
    return value;
  }, [draft, content]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      await saveSiteContent(draft);
      await refresh();
      setSaveMessage({ ok: true, text: 'Published. Your changes are live for every visitor.' });
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'The changes could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if ((loading && !draft) || (!draft && !loadError)) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-wine-ornament text-sm text-ivory/70">
        <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" /> Loading the studio…
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-wine-ornament px-5 text-center text-ivory">
        <ShieldAlert className="h-8 w-8 text-gold" aria-hidden="true" />
        <p className="font-display text-3xl">The studio could not load the content.</p>
        <p className="max-w-md text-sm text-ivory/60">{loadError || 'Check your backend settings and try again.'}</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => { void refresh(); void loadSiteContent(); }} className="btn-gold">Try again</button>
          <button type="button" onClick={onSignOut} className="btn-light">Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-grain">
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-secondary/95 text-ivory shadow-[0_18px_40px_-25px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
            <div>
              <p className="eyebrow text-gold/70">Private editor</p>
              <p className="font-display text-xl leading-none text-ivory">Keeper’s Studio</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dirty && <span className="hidden rounded-full border border-gold/35 bg-gold/10 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-gold sm:inline-flex">Unsaved changes</span>}
            <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-gold/25 px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory/70 transition-colors hover:border-gold/60 hover:text-gold">View site</Link>
            <button type="button" onClick={() => void save()} disabled={saving || !dirty} className="btn-gold !min-h-11 !px-5 !text-[10px] disabled:cursor-not-allowed disabled:opacity-45">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {saving ? 'Publishing…' : dirty ? 'Save & publish' : 'Saved'}
            </button>
            <button type="button" onClick={onSignOut} aria-label="Sign out" title={`Signed in as ${session.user.email ?? 'admin'}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 text-gold transition-colors hover:bg-gold/10"><LogOut className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
        <nav aria-label="Editor sections" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex gap-1 overflow-x-auto pb-2">
            {tabs.map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-current={tab === item.id ? 'page' : undefined} className={cn('min-h-10 shrink-0 rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors', tab === item.id ? 'bg-gold text-secondary' : 'text-ivory/60 hover:bg-white/5 hover:text-ivory')}>
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-ink/50">
            Signed in as <span className="font-medium text-primary">{session.user.email}</span>. Changes stay in this draft until you press <span className="font-medium text-primary">Save &amp; publish</span>.
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-primary/40">Content version {draft.meta.version}</p>
        </div>

        <AnimatePresence>
          {(saveMessage || saveError) && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className={cn('mb-5 rounded-xl border px-4 py-3 text-sm leading-relaxed', saveError || saveMessage?.ok === false ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800')}>
              {saveError || saveMessage?.text}
            </motion.div>
          )}
        </AnimatePresence>

        {tab === 'basics' && <BasicsTab draft={draft} patch={patch} />}
        {tab === 'photos' && <PhotosTab draft={draft} patch={patch} />}
        {tab === 'words' && <WordsTab draft={draft} patch={patch} />}
        {tab === 'worlds' && <WorldsTab draft={draft} patch={patch} />}
        {tab === 'audio' && <AudioTab draft={draft} patch={patch} />}
        {tab === 'secret' && <SecretTab token={session.access_token} />}
      </main>

      {dirty && (
        <div className="safe-bottom sticky bottom-0 z-30 border-t border-gold/20 bg-secondary/95 px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ivory/60">You have unsaved changes</p>
            <button type="button" onClick={() => void save()} disabled={saving} className="btn-gold !min-h-11 !px-5 !text-[10px]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {saving ? 'Publishing…' : 'Save & publish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Entry
// ---------------------------------------------------------------------------

export function AdminPage() {
  useNoIndex();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    document.title = 'Private Editor · A Universe Named Yumna';
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setChecking(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const existing = await getAdminSession();
        const isAdmin = existing ? await checkIsAdmin(existing.user) : false;
        if (active) setSession(isAdmin && existing ? existing : null);
        if (existing && !isAdmin) await supabase.auth.signOut();
      } catch {
        if (active) setSession(null);
      } finally {
        if (active) setChecking(false);
      }
    })();
    const unsubscribe = onAdminAuthChange(async (next) => {
      if (!next) {
        if (active) setSession(null);
        return;
      }
      const isAdmin = await checkIsAdmin(next.user);
      if (active) setSession(isAdmin ? next : null);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await signOutAdmin();
    setSession(null);
  };

  if (!isSupabaseConfigured) return <SetupScreen />;

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-wine-ornament text-sm text-ivory/70">
        <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" /> Checking your session…
      </div>
    );
  }

  if (!session) return <LoginScreen onSignedIn={setSession} />;

  return <Dashboard session={session} onSignOut={() => void handleSignOut()} />;
}
