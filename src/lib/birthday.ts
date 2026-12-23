export type BirthdayPhase = 'before' | 'today' | 'after';

export interface BirthdayStatus {
  phase: BirthdayPhase;
  target: Date;
  targetYear: number;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  turningAge: number | null;
}

export interface MonthDay {
  month: number;
  day: number;
}

const MS_SECOND = 1000;
const MS_MINUTE = 60 * MS_SECOND;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

/** Parse a date-only string (YYYY-MM-DD) without timezone shifts. */
export function parseDateOnly(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return { year, month, day };
}

export function getMonthDay(value: string, fallback: MonthDay = { month: 0, day: 16 }): MonthDay {
  const parsed = parseDateOnly(value);
  return parsed ? { month: parsed.month, day: parsed.day } : fallback;
}

export function getBirthYear(value: string): number | null {
  return parseDateOnly(value)?.year ?? null;
}

/**
 * Calculate the next birthday in the visitor's local timezone.
 * - On the birthday (local date): phase "today".
 * - Before the birthday: countdown to this year's date.
 * - After the birthday: countdown to next year's date, phase "after".
 */
export function getBirthdayStatus(
  now: Date = new Date(),
  birthday: MonthDay = { month: 0, day: 16 },
  birthYear: number | null = 2005
): BirthdayStatus {
  const year = now.getFullYear();
  const startOfToday = new Date(year, now.getMonth(), now.getDate());
  const thisYear = new Date(year, birthday.month, birthday.day, 0, 0, 0, 0);
  const isToday = now.getMonth() === birthday.month && now.getDate() === birthday.day;

  if (isToday) {
    return {
      phase: 'today',
      target: thisYear,
      targetYear: year,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      turningAge: birthYear ? year - birthYear : null
    };
  }

  const hasPassed = thisYear.getTime() < startOfToday.getTime();
  const targetYear = hasPassed ? year + 1 : year;
  const target = new Date(targetYear, birthday.month, birthday.day, 0, 0, 0, 0);
  const totalMs = Math.max(0, target.getTime() - now.getTime());

  return {
    phase: hasPassed ? 'after' : 'before',
    target,
    targetYear,
    totalMs,
    days: Math.floor(totalMs / MS_DAY),
    hours: Math.floor((totalMs % MS_DAY) / MS_HOUR),
    minutes: Math.floor((totalMs % MS_HOUR) / MS_MINUTE),
    seconds: Math.floor((totalMs % MS_MINUTE) / MS_SECOND),
    turningAge: birthYear ? targetYear - birthYear : null
  };
}

export function formatLongDate(value: string): string {
  const parsed = parseDateOnly(value);
  if (!parsed) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(parsed.year, parsed.month, parsed.day));
}

export function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
