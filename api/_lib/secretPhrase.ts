import { timingSafeEqual } from 'node:crypto';
import { normalizeSecretPhrase, verifyPassword } from './secretHash';

/**
 * The phrase the secret door opens with unless the keeper overrides it with
 * the server-only SECRET_DOOR_PASSWORD environment variable or sets a new
 * phrase in the private editor. This constant never ships to the browser.
 */
export const DEFAULT_SECRET_PHRASE = 'I LOVE YOU';

export { normalizeSecretPhrase };

/** Read the server-only override, if one is configured. */
export function getEnvSecretPhrase(): string | null {
  const raw = process.env.SECRET_DOOR_PASSWORD;
  if (typeof raw !== 'string') return null;
  const normalized = normalizeSecretPhrase(raw);
  return normalized ? normalized : null;
}

/** Timing-safe comparison of two plain phrases, both normalized first. */
export function matchesPlainPhrase(candidate: string, expected: string): boolean {
  const a = Buffer.from(normalizeSecretPhrase(candidate), 'utf8');
  const b = Buffer.from(normalizeSecretPhrase(expected), 'utf8');
  if (a.length !== b.length) {
    timingSafeEqual(b, b);
    return false;
  }
  return timingSafeEqual(a, b);
}

export interface StoredPasswordRecord {
  password_hash?: string | null;
  salt?: string | null;
}

/**
 * Verify a visitor's phrase on the server.
 *
 * Priority:
 *   1. SECRET_DOOR_PASSWORD environment variable, when set.
 *   2. A hashed phrase saved in the private editor, when present.
 *   3. The built-in default phrase, "I LOVE YOU".
 */
export function verifySecretPhrase(candidate: string, record: StoredPasswordRecord | null): boolean {
  const envPhrase = getEnvSecretPhrase();
  if (envPhrase) return matchesPlainPhrase(candidate, envPhrase);

  if (record?.password_hash && record?.salt) {
    return verifyPassword(candidate, record.salt, record.password_hash);
  }

  return matchesPlainPhrase(candidate, DEFAULT_SECRET_PHRASE);
}
