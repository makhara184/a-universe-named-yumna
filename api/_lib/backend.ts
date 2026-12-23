import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { VercelRequest } from '@vercel/node';
import type { PrivatePhoto, SecretContent } from '../../src/types/content';
import { secretContentTemplate } from './secretTemplate';

export const PRIVATE_BUCKET = 'private-media';
export const PUBLIC_BUCKET = 'media';

export function getServiceConfig(): { url: string; serviceKey: string } | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return { url, serviceKey };
}

export function createServiceClient(): SupabaseClient | null {
  const config = getServiceConfig();
  if (!config) return null;
  return createClient(config.url, config.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
}

export function getBearerToken(req: VercelRequest): string | null {
  const header = req.headers.authorization;
  if (!header || Array.isArray(header)) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : null;
}

export async function getVerifiedUser(
  client: SupabaseClient,
  token: string
): Promise<User | null> {
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export async function isAdminUser(client: SupabaseClient, user: User): Promise<boolean> {
  const { data, error } = await client
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function toText(value: unknown, fallback: string, maxLength = 12000): string {
  return isString(value) ? value.slice(0, maxLength) : fallback;
}

function sanitizePrivatePhotos(value: unknown): PrivatePhoto[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, index) => ({
      id: toText(item.id, `private-photo-${index + 1}`, 80),
      path: toText(item.path, '', 300).replace(/^\/+/, ''),
      caption: toText(item.caption, '', 300)
    }))
    .filter((item) => item.path && !item.path.includes('..'))
    .slice(0, 60);
}

export function sanitizeSecretContent(value: unknown): SecretContent {
  const source =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const base = secretContentTemplate;
  return {
    letterTitle: toText(source.letterTitle, base.letterTitle, 200),
    letterBody: toText(source.letterBody, base.letterBody, 12000),
    messageTitle: toText(source.messageTitle, base.messageTitle, 200),
    messageBody: toText(source.messageBody, base.messageBody, 4000),
    poemTitle: toText(source.poemTitle, base.poemTitle, 200),
    poemBody: toText(source.poemBody, base.poemBody, 6000),
    surpriseTitle: toText(source.surpriseTitle, base.surpriseTitle, 200),
    surpriseBody: toText(source.surpriseBody, base.surpriseBody, 4000),
    finalNote: toText(source.finalNote, base.finalNote, 4000),
    privatePhotos: sanitizePrivatePhotos(source.privatePhotos)
  };
}

export async function readSecretContent(client: SupabaseClient): Promise<SecretContent> {
  const { data, error } = await client
    .from('secret_content')
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw new Error('Could not read private content');
  return sanitizeSecretContent(data?.data ?? secretContentTemplate);
}

export async function signPrivatePhotos(
  client: SupabaseClient,
  content: SecretContent,
  expiresIn = 3600
): Promise<Array<{ id: string; caption: string; url: string }>> {
  const signed: Array<{ id: string; caption: string; url: string }> = [];
  for (const photo of content.privatePhotos) {
    const { data, error } = await client.storage
      .from(PRIVATE_BUCKET)
      .createSignedUrl(photo.path, expiresIn);
    if (!error && data?.signedUrl) {
      signed.push({ id: photo.id, caption: photo.caption, url: data.signedUrl });
    }
  }
  return signed;
}

export function setNoStore(res: { setHeader: (name: string, value: string) => void }): void {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

export function getClientKey(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded[0]) return forwarded[0];
  return req.socket?.remoteAddress || 'unknown';
}
