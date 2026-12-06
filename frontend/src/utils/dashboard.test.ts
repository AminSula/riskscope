import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, ASSESSMENTS_BY_KEY } from '../assessments';
import type { ResultEntry, ResultsLog } from '../models/results-log';
import { dueSoon, focusCheck, lastChange, overallSeries } from './dashboard';
import { dueChecks } from './reminders';

const now = new Date('2026-11-29T12:00:00');

// One saved result, `daysAgo` days before now
function entry(total: number, daysAgo: number): ResultEntry {
  return { total, tierKey: 'x', tierLabel: 'X', at: new Date(now.getTime() - daysAgo * 86_400_000).toISOString() };
}

// A results log from lists of results per check (newest first)
function logOf(byKey: Record<string, ResultEntry[]>): ResultsLog {
  return Object.fromEntries(Object.entries(byKey).map(([k, h]) => [k, { latest: h[0], history: h }]));
}

describe('focusCheck', () => {
  const { sleep, heart, diabetes, cold } = ASSESSMENTS_BY_KEY;

  it('puts an overdue re-check first', () => {
    const log = logOf({ sleep: [entry(2, 40)], heart: [entry(15, 1)] });
    const due = dueChecks(ASSESSMENTS, log, now);
    const taken = [
      { config: sleep, total: 2, tier: 'low' as const },
      { config: heart, total: 15, tier: 'high' as const },
    ];
    expect(focusCheck(due, taken, [], log)).toEqual({ config: sleep, reason: 'due', days: 40 });
  });

  it('then the highest risk, then a check not taken yet', () => {
    const log = logOf({ heart: [entry(15, 1)] });
    expect(focusCheck([], [{ config: heart, total: 15, tier: 'high' }], [diabetes], log)?.reason).toBe('high');
    expect(focusCheck([], [{ config: heart, total: 1, tier: 'low' }], [diabetes], log)).toEqual({
      config: diabetes,
      reason: 'new',
    });
  });

  it('picks the check taken longest ago when all is well', () => {
    const log = logOf({ heart: [entry(1, 3)], cold: [entry(0, 9)] });
    const taken = [
      { config: heart, total: 1, tier: 'low' as const },
      { config: cold, total: 0, tier: 'low' as const },
    ];
    expect(focusCheck([], taken, [], log)).toEqual({ config: cold, reason: 'allGood' });
    expect(focusCheck([], [], [], {})).toBeNull();
  });
});

describe('dueSoon', () => {
  it('lists checks due within a week, the soonest first', () => {
    // sleep is every 30 days, allergy every 30, heart every 180
    const log = logOf({ sleep: [entry(1, 25)], allergy: [entry(1, 28)], heart: [entry(1, 10)] });
    expect(dueSoon(ASSESSMENTS, log, now).map((s) => [s.config.key, s.daysLeft])).toEqual([
      ['allergy', 2],
      ['sleep', 5],
    ]);
  });
});

describe('lastChange', () => {
  it('compares the latest result with the one before', () => {
    expect(lastChange([entry(5, 0), entry(8, 10), entry(1, 20)])).toEqual({ trend: 'better', change: -3 });
    expect(lastChange([entry(9, 0), entry(8, 10)])).toEqual({ trend: 'worse', change: 1 });
    expect(lastChange([entry(9, 0)])).toBeNull();
  });
});

describe('overallSeries', () => {
  it('averages the latest share of every check, one point per day', () => {
    const { sleep, heart } = ASSESSMENTS_BY_KEY;
    const log = logOf({
      sleep: [entry(0, 0), entry(sleep.maxScore, 10)],
      heart: [entry(heart.maxScore / 2, 5)],
    });
    expect(overallSeries(ASSESSMENTS, log).map((p) => p.value)).toEqual([100, 75, 25]);
  });
});
