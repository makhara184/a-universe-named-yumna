import { describe, expect, it } from 'vitest';
import {
  formatLongDate,
  getBirthYear,
  getBirthdayStatus,
  getMonthDay,
  parseDateOnly,
  twoDigits
} from './birthday';

const YUMNA = { month: 0, day: 16 };

describe('getBirthdayStatus', () => {
  it('counts down before the birthday early in the same local calendar year', () => {
    const status = getBirthdayStatus(new Date(2027, 0, 1, 0, 0, 0), YUMNA, 2005);
    expect(status.phase).toBe('before');
    expect(status.targetYear).toBe(2027);
    expect(status.target).toEqual(new Date(2027, 0, 16, 0, 0, 0, 0));
    expect(status.days).toBe(15);
    expect(status.hours).toBe(0);
    expect(status.minutes).toBe(0);
    expect(status.seconds).toBe(0);
    expect(status.turningAge).toBe(22);
  });

  it('counts to next year once this year\u2019s birthday has passed', () => {
    const status = getBirthdayStatus(new Date(2026, 11, 20, 0, 0, 0), YUMNA, 2005);
    expect(status.phase).toBe('after');
    expect(status.targetYear).toBe(2027);
    expect(status.target).toEqual(new Date(2027, 0, 16, 0, 0, 0, 0));
    expect(status.days).toBe(27);
    expect(status.hours).toBe(0);
    expect(status.minutes).toBe(0);
    expect(status.seconds).toBe(0);
    expect(status.turningAge).toBe(22);
  });

  it('keeps the minutes accurate across New Year Eve', () => {
    const status = getBirthdayStatus(new Date(2026, 11, 31, 23, 59, 0), YUMNA, 2005);
    expect(status.phase).toBe('after');
    expect(status.targetYear).toBe(2027);
    expect(status.days).toBe(15);
    expect(status.hours).toBe(0);
    expect(status.minutes).toBe(1);
    expect(status.seconds).toBe(0);
  });

  it('reports today all through the birthday', () => {
    const morning = getBirthdayStatus(new Date(2027, 0, 16, 6, 0, 0), YUMNA, 2005);
    const night = getBirthdayStatus(new Date(2027, 0, 16, 23, 59, 59), YUMNA, 2005);
    for (const status of [morning, night]) {
      expect(status.phase).toBe('today');
      expect(status.targetYear).toBe(2027);
      expect(status.totalMs).toBe(0);
      expect(status.days).toBe(0);
      expect(status.hours).toBe(0);
      expect(status.minutes).toBe(0);
      expect(status.seconds).toBe(0);
      expect(status.turningAge).toBe(22);
    }
  });

  it('counts to next year right after the birthday', () => {
    const status = getBirthdayStatus(new Date(2027, 0, 17, 0, 0, 0), YUMNA, 2005);
    expect(status.phase).toBe('after');
    expect(status.targetYear).toBe(2028);
    expect(status.days).toBe(364);
    expect(status.turningAge).toBe(23);
  });

  it('counts to next year after the birthday has passed in the same year', () => {
    const status = getBirthdayStatus(new Date(2027, 2, 1, 12, 0, 0), YUMNA, 2005);
    expect(status.phase).toBe('after');
    expect(status.targetYear).toBe(2028);
    expect(status.target).toEqual(new Date(2028, 0, 16, 0, 0, 0, 0));
  });

  it('handles the last second before the birthday', () => {
    const status = getBirthdayStatus(new Date(2027, 0, 15, 23, 59, 59), YUMNA, 2005);
    expect(status.phase).toBe('before');
    expect(status.days).toBe(0);
    expect(status.hours).toBe(0);
    expect(status.minutes).toBe(0);
    expect(status.seconds).toBe(1);
  });

  it('uses a two-digit-safe date format for the couple (10 January)', () => {
    const status = getBirthdayStatus(new Date(2027, 0, 2, 12, 0, 0), { month: 0, day: 10 }, 2005);
    expect(status.phase).toBe('before');
    expect(status.days).toBe(7);
    expect(status.hours).toBe(12);
    expect(status.turningAge).toBe(22);
  });

  it('reports null age when the birth year is unknown', () => {
    const status = getBirthdayStatus(new Date(2026, 11, 20), YUMNA, null);
    expect(status.turningAge).toBeNull();
  });
});

describe('date helpers', () => {
  it('parses date-only strings without a timezone shift', () => {
    expect(parseDateOnly('2005-01-16')).toEqual({ year: 2005, month: 0, day: 16 });
    expect(parseDateOnly('2005-01-10')).toEqual({ year: 2005, month: 0, day: 10 });
  });

  it('rejects impossible or malformed dates', () => {
    expect(parseDateOnly('2005-02-30')).toBeNull();
    expect(parseDateOnly('16-01-2005')).toBeNull();
    expect(parseDateOnly('')).toBeNull();
  });

  it('extracts month, day and birth year with a safe fallback', () => {
    expect(getMonthDay('2005-01-16')).toEqual({ month: 0, day: 16 });
    expect(getMonthDay('not a date', YUMNA)).toEqual(YUMNA);
    expect(getBirthYear('2005-01-10')).toBe(2005);
    expect(getBirthYear('nonsense')).toBeNull();
  });

  it('formats long dates and pads numbers', () => {
    expect(formatLongDate('2005-01-16')).toBe('16 January 2005');
    expect(formatLongDate('2005-01-10')).toBe('10 January 2005');
    expect(formatLongDate('unknown')).toBe('unknown');
    expect(twoDigits(6)).toBe('06');
    expect(twoDigits(23)).toBe('23');
  });
});
