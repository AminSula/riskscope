import type { TFunction } from 'i18next';

/** Whole calendar days between an ISO timestamp and now (last night 23:00 counts as yesterday). */
export function calendarDaysSince(iso: string, now = new Date()): number {
  const then = new Date(iso);
  // Midnight at the start of a day
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((startOf(now) - startOf(then)) / 86_400_000);
}

// "Checked today", "Checked 3 days ago", "Checked 5 weeks ago", "Checked 7 months ago", "Checked 2 years ago"
export function nudgeText(iso: string, t: TFunction, now = new Date()): string {
  const days = calendarDaysSince(iso, now);
  if (days <= 0) return t('date.today');
  if (days === 1) return t('date.yesterday');
  if (days < 14) return t('date.daysAgo', { count: days });
  if (days < 60) return t('date.weeksAgo', { count: Math.floor(days / 7) });
  if (days < 365) return t('date.monthsAgo', { count: Math.floor(days / 30) });
  return t('date.yearsAgo', { count: Math.floor(days / 365) });
}

// ---- Albanian dates ----
// Many browsers ship without Albanian date names, and then Intl quietly falls back to English.
// So for Albanian the names come from here instead.
const SQ_MONTHS = [
  'janar',
  'shkurt',
  'mars',
  'prill',
  'maj',
  'qershor',
  'korrik',
  'gusht',
  'shtator',
  'tetor',
  'nëntor',
  'dhjetor',
];
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'];
/** Monday first, like the week on the Plan page. */
const SQ_WEEKDAYS = ['e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë', 'e diel'];
const SQ_WEEKDAYS_NARROW = ['H', 'M', 'M', 'E', 'P', 'S', 'D'];

// True for Albanian ("sq", "sq-AL", ...)
function isAlbanian(lang: string): boolean {
  return lang.toLowerCase().startsWith('sq');
}

// 0 = Monday ... 6 = Sunday
function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

// "14:05"
function clock(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// Formats a date in the current language, e.g. "28 Nov 2026" or "28 nën 2026, 14:05"
export function formatDate(iso: string, lang: string, withTime = false): string {
  const d = new Date(iso);
  if (isAlbanian(lang)) {
    const day = `${d.getDate()} ${SQ_MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
    return withTime ? `${day}, ${clock(d)}` : day;
  }
  return new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(d);
}

// Today's weekday and date, e.g. "Saturday, December 5" or "e shtunë, 5 dhjetor"
export function formatLongDay(date: Date, lang: string): string {
  if (isAlbanian(lang)) return `${SQ_WEEKDAYS[mondayIndex(date)]}, ${date.getDate()} ${SQ_MONTHS[date.getMonth()]}`;
  return new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

// Monday to Sunday: one-letter names for the day buttons, and full names for screen readers
export function weekdayNames(lang: string): { narrow: string[]; long: string[] } {
  if (isAlbanian(lang)) return { narrow: SQ_WEEKDAYS_NARROW, long: SQ_WEEKDAYS };
  const monday = new Date(2026, 10, 30);
  const days = Array.from({ length: 7 }, (_, i) => new Date(monday.getTime() + i * 86_400_000));
  // Formats every day with one style
  const names = (weekday: 'narrow' | 'long') => days.map((d) => new Intl.DateTimeFormat(lang, { weekday }).format(d));
  return { narrow: names('narrow'), long: names('long') };
}
