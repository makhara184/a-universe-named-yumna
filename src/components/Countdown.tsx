import { motion, useReducedMotion } from 'framer-motion';
import { CalendarHeart, PartyPopper, Sparkles } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useNow } from '../hooks/useNow';
import { getBirthdayStatus, getBirthYear, getMonthDay, twoDigits } from '../lib/birthday';
import { Ornament } from './ui';
import { cn } from '../lib/utils';

function dateLabelFor(target: Date): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(target);
}

export function Countdown({ className }: { className?: string }) {
  const { content } = useContent();
  const now = useNow(1000);
  const reduce = useReducedMotion();
  const birthday = getMonthDay(content.people.herBirthday, { month: 0, day: 16 });
  const birthYear = getBirthYear(content.people.herBirthday) ?? 2005;
  const status = getBirthdayStatus(now, birthday, birthYear);
  const herName = content.people.herName;
  const dayLabel = dateLabelFor(new Date(status.targetYear, birthday.month, birthday.day));
  const units = [
    { label: 'Days', value: String(status.days).padStart(2, '0') },
    { label: 'Hours', value: twoDigits(status.hours) },
    { label: 'Minutes', value: twoDigits(status.minutes) },
    { label: 'Seconds', value: twoDigits(status.seconds) }
  ];

  const spoken =
    status.phase === 'today'
      ? `Today is ${herName}'s birthday. Happy birthday, ${herName}.`
      : status.phase === 'before'
        ? `${status.days} days, ${status.hours} hours and ${status.minutes} minutes until ${herName}'s birthday on ${dayLabel}.`
        : `${herName}'s birthday has passed. Her next birthday is on ${dayLabel}: ${status.days} days, ${status.hours} hours and ${status.minutes} minutes from now.`;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[1.75rem] border border-gold/25 bg-secondary/70 p-5 text-ivory shadow-card backdrop-blur-xl sm:p-7',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(217,155,177,0.25),transparent_68%)] blur-2xl"
      />
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" aria-hidden="true" />

      <div role="timer" aria-live="off" className="relative">
        <p className="sr-only">{spoken}</p>

        {status.phase === 'today' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0.2 : 0.8 }}
            className="py-2 text-center"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <PartyPopper className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="eyebrow text-gold/80">Today is the day</p>
            <p className="mt-2 font-display text-4xl text-ivory sm:text-5xl">
              Happy Birthday, {herName}.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory/70">
              Today the whole universe celebrates you. {status.turningAge ? `You turn ${status.turningAge} today — ` : ''}
              and you make growing older look like the loveliest adventure.
            </p>
            <Ornament className="mt-4" tone="gold" />
          </motion.div>
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-2 text-gold/80">
                  {status.phase === 'before' ? (
                    <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {status.phase === 'before' ? 'Counting down to her day' : 'Her day may have passed, but the celebration never ends'}
                </p>
                <h3 className="mt-2 font-display text-[1.7rem] leading-tight text-ivory sm:text-[2rem]">
                  {status.phase === 'before' ? (
                    <>
                      {dayLabel} is on its way
                      {status.turningAge ? (
                        <span className="text-gold"> · {status.turningAge}</span>
                      ) : null}
                    </>
                  ) : (
                    <>
                      Next birthday: <span className="text-gold">{dayLabel}</span>
                    </>
                  )}
                </h3>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ivory/65">
                  {status.phase === 'before'
                    ? `A gentle reminder that the world is getting ready to celebrate ${herName} again.`
                    : `January 16 has come and gone, but ${herName} is still worth celebrating today, tomorrow, and on every ordinary day in between.`}
                </p>
              </div>
              <span className="hidden shrink-0 rounded-full border border-gold/25 bg-gold/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-gold/80 sm:inline-flex">
                {status.phase === 'before' ? 'Almost here' : 'Until next year'}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3" aria-hidden="true">
              {units.map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.045] px-1 py-3 text-center sm:py-4"
                >
                  <span className="block font-display text-[1.9rem] leading-none text-ivory tabular-nums sm:text-[2.75rem]">
                    {unit.value}
                  </span>
                  <span className="mt-1.5 block text-[9px] font-medium uppercase tracking-[0.22em] text-gold/70 sm:text-[10px]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
