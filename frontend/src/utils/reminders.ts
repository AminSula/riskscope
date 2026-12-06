import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import type { ResultsLog } from '../models/results-log';
import { calendarDaysSince } from './date';

export interface DueCheck {
  config: AssessmentConfig<AssessmentForm>;
  /** Days since the last result. */
  days: number;
}

// The checks whose last result is older than their re-check interval, most overdue first
export function dueChecks(
  assessments: AssessmentConfig<AssessmentForm>[],
  log: ResultsLog,
  now = new Date(),
): DueCheck[] {
  return assessments
    .flatMap((config) => {
      const latest = log[config.key]?.latest;
      if (!config.recheckDays || !latest) return [];
      const days = calendarDaysSince(latest.at, now);
      return days >= config.recheckDays ? [{ config, days }] : [];
    })
    .sort((a, b) => b.days / (b.config.recheckDays ?? 1) - a.days / (a.config.recheckDays ?? 1));
}
