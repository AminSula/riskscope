import { describe, expect, it } from 'vitest';
import { ASSESSMENTS } from '../assessments';
import type { ResultsLog } from '../models/results-log';
import { dueChecks } from './reminders';

// A results log with one result per check, `days` ago
function logWith(days: Record<string, number>, now: Date): ResultsLog {
  return Object.fromEntries(
    Object.entries(days).map(([key, d]) => {
      const entry = {
        total: 1,
        tierKey: 'low',
        tierLabel: 'Low',
        at: new Date(now.getTime() - d * 86_400_000).toISOString(),
      };
      return [key, { latest: entry, history: [entry] }];
    }),
  );
}

describe('dueChecks', () => {
  const now = new Date('2026-11-28T12:00:00');

  it('lists checks older than their re-check interval, most overdue first', () => {
    const due = dueChecks(ASSESSMENTS, logWith({ sleep: 40, allergy: 90, diabetes: 30 }, now), now);
    expect(due.map((d) => d.config.key)).toEqual(['allergy', 'sleep']);
  });

  it('ignores checks never taken and checks without an interval', () => {
    expect(dueChecks(ASSESSMENTS, logWith({ cold: 400 }, now), now)).toEqual([]);
  });
});
