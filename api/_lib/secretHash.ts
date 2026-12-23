import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;

/**
 * One consistent form for the secret phrase: Unicode-compatible, trimmed,
 * inner runs of whitespace collapsed to one space, and uppercased.
 * This lets "i love you", "  I   Love You " and "I LOVE YOU" all match.
 */
export function normalizeSecretPhrase(value: string): string {
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ').toUpperCase();
}

/** Create a salted scrypt hash. Server-only. */
export function createPasswordRecord(password: string): { hash: string; salt: string } {
  const salt = randomBytes(16);
  const hash = scryptSync(normalizeSecretPhrase(password), salt, KEY_LENGTH).toString('hex');
  return { hash, salt: salt.toString('hex') };
}

/** Check a password against a stored hash with a timing-safe comparison. */
export function verifyPassword(password: string, saltHex: string, hashHex: string): boolean {
  try {
    const expected = Buffer.from(hashHex, 'hex');
    if (expected.length !== KEY_LENGTH) return false;
    const candidate = scryptSync(normalizeSecretPhrase(password), Buffer.from(saltHex, 'hex'), KEY_LENGTH);
    return timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

/** Small in-memory brake against rapid guessing. Resets when the instance recycles. */
export class AttemptLimiter {
  private failures = new Map<string, { count: number; resetAt: number }>();
  private windowMs: number;
  private maxFailures: number;

  constructor(maxFailures = 10, windowMs = 10 * 60 * 1000) {
    this.maxFailures = maxFailures;
    this.windowMs = windowMs;
  }

  isBlocked(key: string, now = Date.now()): boolean {
    const entry = this.failures.get(key);
    if (!entry) return false;
    if (entry.resetAt <= now) {
      this.failures.delete(key);
      return false;
    }
    return entry.count >= this.maxFailures;
  }

  fail(key: string, now = Date.now()): void {
    const entry = this.failures.get(key);
    if (!entry || entry.resetAt <= now) {
      this.failures.set(key, { count: 1, resetAt: now + this.windowMs });
      return;
    }
    entry.count += 1;
  }

  succeed(key: string): void {
    this.failures.delete(key);
  }
}
