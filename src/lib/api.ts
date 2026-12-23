import type { Session, User } from '@supabase/supabase-js';
import { defaultContent } from '../content/site';
import type { SecretPayload, SiteContent } from '../types/content';
import { isSupabaseConfigured, supabase } from './supabase';

const PUBLIC_BUCKET = 'media';
const PRIVATE_BUCKET = 'private-media';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status = 0, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/** Merge saved content with built-in defaults so new fields never break an older save. */
export function mergeContent<T>(base: T, saved: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(saved)) {
    return (saved === undefined || saved === null ? base : saved) as T;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    const baseValue = (base as Record<string, unknown>)[key];
    const savedValue = saved[key];
    if (savedValue === undefined || savedValue === null) continue;
    if (Array.isArray(baseValue)) {
      if (Array.isArray(savedValue)) result[key] = savedValue;
    } else if (isPlainObject(baseValue)) {
      result[key] = isPlainObject(savedValue) ? mergeContent(baseValue, savedValue) : baseValue;
    } else if (typeof savedValue === typeof baseValue) {
      result[key] = savedValue;
    }
  }
  return result as T;
}

function cloneDefaults(): SiteContent {
  return typeof structuredClone === 'function'
    ? structuredClone(defaultContent)
    : (JSON.parse(JSON.stringify(defaultContent)) as SiteContent);
}

export interface LoadedContent {
  content: SiteContent;
  source: 'defaults' | 'supabase';
}

export async function loadSiteContent(): Promise<LoadedContent> {
  if (!supabase) return { content: cloneDefaults(), source: 'defaults' };
  const { data, error } = await supabase
    .from('site_content')
    .select('data')
    .eq('id', 'main')
    .maybeSingle();
  if (error) throw new ApiError('Could not load the saved content.', 0, error.code);
  if (!data?.data) return { content: cloneDefaults(), source: 'defaults' };
  return { content: mergeContent(cloneDefaults(), data.data), source: 'supabase' };
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  if (!supabase) throw new ApiError('Connect Supabase before saving content.', 503, 'NO_BACKEND');
  const { error } = await supabase.from('site_content').upsert(
    {
      id: 'main',
      data: { ...content, meta: { ...content.meta, version: (content.meta.version || 0) + 1 } },
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  );
  if (error) {
    if (error.code === '42501') {
      throw new ApiError('This account does not have permission to publish changes.', 403, error.code);
    }
    throw new ApiError('The changes could not be saved. Check your connection and try again.', 0, error.code);
  }
}

export async function signInAdmin(email: string, password: string): Promise<Session> {
  if (!supabase) throw new ApiError('Connect Supabase before signing in.', 503, 'NO_BACKEND');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    throw new ApiError('The email or password is not correct.', 401);
  }
  const { data: adminFlag, error: adminError } = await supabase.rpc('is_admin');
  if (adminError || adminFlag !== true) {
    await supabase.auth.signOut();
    throw new ApiError('This account is not an administrator for this universe.', 403);
  }
  return data.session;
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getAdminSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!supabase || !user) return false;
  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

export function onAdminAuthChange(callback: (session: Session | null) => void): () => void {
  if (!supabase) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

// ---------------------------------------------------------------------------
// Media uploads
// ---------------------------------------------------------------------------

export type UploadKind = 'image' | 'audio';
export type UploadVisibility = 'public' | 'private';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/aac'
];

function extensionFor(file: File, kind: UploadKind): string {
  const fromName = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() ?? '' : '';
  if (kind === 'image') return 'webp';
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName === 'mp3' ? 'mp3' : fromName;
  const map: Record<string, string> = {
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/ogg': 'ogg',
    'audio/webm': 'webm',
    'audio/aac': 'aac'
  };
  return map[file.type] ?? 'mp3';
}

function randomPart(): string {
  return Math.random().toString(36).slice(2, 10);
}

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    return image;
  } catch {
    throw new ApiError('This image could not be read. Try a JPG, PNG, or WebP file.', 400);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Resize and convert an image to WebP in the browser before uploading it. */
export async function optimizeImage(
  file: File,
  maxDimension = 2400,
  quality = 0.84
): Promise<{ blob: Blob; width: number; height: number }> {
  const image = await loadImageElement(file);
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ApiError('Your browser cannot prepare images for upload.', 500);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', quality);
  });
  if (!blob) throw new ApiError('The image could not be compressed. Try another file.', 400);
  return { blob, width, height };
}

export interface UploadResult {
  path: string;
  url: string;
  size: number;
  mime: string;
}

export async function uploadMedia(
  file: File,
  options: { kind: UploadKind; folder: string; visibility?: UploadVisibility }
): Promise<UploadResult> {
  if (!supabase) throw new ApiError('Connect Supabase before uploading media.', 503, 'NO_BACKEND');
  const visibility = options.visibility ?? 'public';
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ApiError('This file is larger than 20 MB. Choose a smaller file.', 400);
  }

  let payload: Blob = file;
  let contentType = file.type;
  let extension = extensionFor(file, options.kind);

  if (options.kind === 'image') {
    if (!IMAGE_TYPES.includes(file.type)) {
      throw new ApiError('Use a JPG, PNG, WebP, or GIF image.', 400);
    }
    const optimized = await optimizeImage(file);
    payload = optimized.blob;
    contentType = 'image/webp';
    extension = 'webp';
  } else {
    if (!AUDIO_TYPES.includes(file.type)) {
      throw new ApiError('Use an MP3, M4A, WAV, OGG, or WebM audio file.', 400);
    }
  }

  if (visibility === 'private' && options.kind !== 'image') {
    throw new ApiError('Only images can be stored in the private bucket.', 400);
  }

  const safeFolder = options.folder.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'misc';
  const bucket = visibility === 'private' ? PRIVATE_BUCKET : PUBLIC_BUCKET;
  const path = `${safeFolder}/${Date.now()}-${randomPart()}.${extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, payload, {
    contentType,
    upsert: false,
    cacheControl: '31536000'
  });
  if (error) {
    if (error.message.toLowerCase().includes('bucket')) {
      throw new ApiError('The storage bucket is missing. Run the Supabase setup SQL first.', 500);
    }
    if (error.statusCode === '403' || error.message.toLowerCase().includes('policy')) {
      throw new ApiError('This account cannot upload files. Check the storage policies.', 403);
    }
    throw new ApiError('The upload failed. Check the file and try again.', 500);
  }

  let url = '';
  if (visibility === 'public') {
    url = supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(path).data.publicUrl;
  } else {
    const { data } = await supabase.storage.from(PRIVATE_BUCKET).createSignedUrl(path, 3600);
    url = data?.signedUrl ?? '';
  }

  return { path, url, size: payload.size, mime: contentType };
}

// ---------------------------------------------------------------------------
// Server-only secret page API
// ---------------------------------------------------------------------------

const NO_API_MESSAGE =
  'The private door could not be reached just now. Please try again in a moment.';

async function parseApiResponse<T>(response: Response): Promise<T> {
  let payload: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = await response.json();
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      payload = parsed as Record<string, unknown>;
    }
  } catch {
    payload = null;
  }
  // A static host, or local dev without the API, may answer with HTML or an empty body.
  if (!payload) {
    throw new ApiError(NO_API_MESSAGE, 503, 'NO_API');
  }
  if (!response.ok) {
    const message =
      typeof payload.error === 'string'
        ? payload.error
        : 'The door could not open right now. Please try again.';
    const code = typeof payload.code === 'string' ? payload.code : undefined;
    throw new ApiError(message, response.status, code);
  }
  return payload as T;
}

export async function requestSecret(password: string): Promise<SecretPayload> {
  let response: Response;
  try {
    response = await fetch('/api/secret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
      cache: 'no-store'
    });
  } catch {
    throw new ApiError('The door could not be reached. Check your connection and try again.', 0, 'NETWORK');
  }
  const payload = await parseApiResponse<SecretPayload>(response);
  if (!payload || typeof payload.content !== 'object' || payload.content === null) {
    throw new ApiError('The door could not open right now. Please try again.', 500, 'BAD_RESPONSE');
  }
  return payload;
}

export async function adminSecretGet(token: string): Promise<SecretPayload> {
  const response = await fetch('/api/admin-secret', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  });
  return parseApiResponse<SecretPayload>(response);
}

export async function adminSecretSave(
  token: string,
  body: { action: 'password'; password: string } | { action: 'content'; content: unknown }
): Promise<{ ok: boolean }> {
  const response = await fetch('/api/admin-secret', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  return parseApiResponse<{ ok: boolean }>(response);
}

export function backendIsConfigured(): boolean {
  return isSupabaseConfigured;
}
