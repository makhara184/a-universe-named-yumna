import { afterEach, describe, expect, it } from 'vitest';
import { createPasswordRecord } from './secretHash';
import {
  DEFAULT_SECRET_PHRASE,
  matchesPlainPhrase,
  normalizeSecretPhrase,
  verifySecretPhrase
} from './secretPhrase';

const originalEnv = process.env.SECRET_DOOR_PASSWORD;

afterEach(() => {
  if (originalEnv === undefined) delete process.env.SECRET_DOOR_PASSWORD;
  else process.env.SECRET_DOOR_PASSWORD = originalEnv;
});

describe('secret phrase normalization', () => {
  it('lowercases, trims and collapses whitespace', () => {
    expect(normalizeSecretPhrase('  i   Love \t you  ')).toBe('I LOVE YOU');
  });

  it('keeps the default phrase exactly "I LOVE YOU"', () => {
    expect(DEFAULT_SECRET_PHRASE).toBe('I LOVE YOU');
    expect(normalizeSecretPhrase(DEFAULT_SECRET_PHRASE)).toBe('I LOVE YOU');
  });

  it('matches different capitalizations and spacing', () => {
    expect(matchesPlainPhrase('I LOVE YOU', 'I LOVE YOU')).toBe(true);
    expect(matchesPlainPhrase('i love you', 'I LOVE YOU')).toBe(true);
    expect(matchesPlainPhrase('  I Love   You ', 'I LOVE YOU')).toBe(true);
    expect(matchesPlainPhrase('I love you!', 'I LOVE YOU')).toBe(false);
  });
});

describe('server-side secret verification', () => {
  it('accepts the default phrase when no env or saved hash exists', () => {
    delete process.env.SECRET_DOOR_PASSWORD;
    expect(verifySecretPhrase('I LOVE YOU', null)).toBe(true);
    expect(verifySecretPhrase('i love you', {})).toBe(true);
    expect(verifySecretPhrase('something else', null)).toBe(false);
  });

  it('uses SECRET_DOOR_PASSWORD when it is configured', () => {
    process.env.SECRET_DOOR_PASSWORD = 'I LOVE YOU';
    expect(verifySecretPhrase('I love you', null)).toBe(true);
    expect(verifySecretPhrase('wrong', null)).toBe(false);

    process.env.SECRET_DOOR_PASSWORD = 'Only us';
    expect(verifySecretPhrase('only us', null)).toBe(true);
    expect(verifySecretPhrase('I LOVE YOU', null)).toBe(false);
  });

  it('checks a saved hash with the same normalization', () => {
    delete process.env.SECRET_DOOR_PASSWORD;
    const record = createPasswordRecord('I Love You');
    expect(verifySecretPhrase('  i   love   you ', { password_hash: record.hash, salt: record.salt })).toBe(true);
    expect(verifySecretPhrase('goodbye', { password_hash: record.hash, salt: record.salt })).toBe(false);
  });
});
