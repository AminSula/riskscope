import { describe, expect, it } from 'vitest';
import i18n from '../i18n';
import { formatDate, formatLongDay, nudgeText, weekdayNames } from './date';

const t = i18n.t.bind(i18n);
const NOW = new Date(2026, 11, 5, 12, 0);
// An ISO date this many days before NOW
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

describe('nudgeText', () => {
  it('counts days, then weeks, then months, then years', () => {
    expect(nudgeText(daysAgo(3), t, NOW)).toBe('Checked 3 days ago');
    expect(nudgeText(daysAgo(21), t, NOW)).toBe('Checked 3 weeks ago');
    expect(nudgeText(daysAgo(200), t, NOW)).toBe('Checked 6 months ago');
    expect(nudgeText(daysAgo(800), t, NOW)).toBe('Checked 2 years ago');
  });
});

describe('Albanian dates', () => {
  it('use Albanian names even where the browser has none', () => {
    expect(formatDate('2026-12-05T13:05:00', 'sq')).toBe('5 dhj 2026');
    expect(formatDate('2026-12-05T13:05:00', 'sq', true)).toBe('5 dhj 2026, 13:05');
    expect(formatLongDay(NOW, 'sq')).toBe('e shtunë, 5 dhjetor');
    expect(weekdayNames('sq').long[0]).toBe('e hënë');
  });

  it('English still comes from the browser', () => {
    expect(weekdayNames('en').long[0]).toBe('Monday');
  });
});
