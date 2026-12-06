// Pure helpers for the home dashboard: the check to focus on today, checks coming up, the latest change
// of each check and one overall risk line. No React in here, so they are easy to test.
import type { AssessmentConfig, AssessmentForm, GaugeTier } from '../models/assessment';
import type { ResultEntry, ResultsLog } from '../models/results-log';
import type { DueCheck } from './reminders';
import type { Trend } from './trend';
import { calendarDaysSince } from './date';

type Config = AssessmentConfig<AssessmentForm>;

/** A check that has a current result. */
export interface TakenCheck {
  config: Config;
  total: number;
  tier: GaugeTier;
}

/** Why a check is today's focus. Texts: home.focus.<reason>.* */
export type FocusReason = 'due' | 'high' | 'moderate' | 'new' | 'allGood';

export interface Focus {
  config: Config;
  reason: FocusReason;
  /** Days since the last result (for 'due'). */
  days?: number;
}

// Share of the maximum score, 0..1 (a higher share means a higher risk)
export function shareOf(total: number, max: number): number {
  return max > 0 ? Math.min(1, Math.max(0, total / max)) : 0;
}

// Picks the one check worth doing today: an overdue re-check first, then the highest risk,
// then a check not taken yet. When everything is fine, the one checked longest ago.
export function focusCheck(due: DueCheck[], taken: TakenCheck[], untaken: Config[], log: ResultsLog): Focus | null {
  if (due.length > 0) return { config: due[0].config, reason: 'due', days: due[0].days };
  const riskiest = [...taken].sort((a, b) => shareOf(b.total, b.config.maxScore) - shareOf(a.total, a.config.maxScore));
  const high = riskiest.find((c) => c.tier === 'high');
  if (high) return { config: high.config, reason: 'high' };
  const moderate = riskiest.find((c) => c.tier === 'moderate');
  if (moderate) return { config: moderate.config, reason: 'moderate' };
  if (untaken.length > 0) return { config: untaken[0], reason: 'new' };
  const oldest = [...taken].sort((a, b) =>
    (log[a.config.key]?.latest?.at ?? '').localeCompare(log[b.config.key]?.latest?.at ?? ''),
  )[0];
  return oldest ? { config: oldest.config, reason: 'allGood' } : null;
}

/** A check that is not due yet, but will be soon. */
export interface SoonCheck {
  config: Config;
  /** Days until it is due (1 = tomorrow). */
  daysLeft: number;
}

// The checks that become due within `within` days, the soonest first
export function dueSoon(assessments: Config[], log: ResultsLog, now = new Date(), within = 7): SoonCheck[] {
  return assessments
    .flatMap((config) => {
      const latest = log[config.key]?.latest;
      if (!config.recheckDays || !latest) return [];
      const daysLeft = config.recheckDays - calendarDaysSince(latest.at, now);
      return daysLeft > 0 && daysLeft <= within ? [{ config, daysLeft }] : [];
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

/** How a check moved since the result before it. */
export interface Change {
  trend: Exclude<Trend, 'single'>;
  /** Latest score minus the one before (negative is better). */
  change: number;
}

// Compares the latest result with the one before it (history is newest first); null for a first result
export function lastChange(historyNewestFirst: ResultEntry[]): Change | null {
  if (historyNewestFirst.length < 2) return null;
  const change = historyNewestFirst[0].total - historyNewestFirst[1].total;
  return { trend: change < 0 ? 'better' : change > 0 ? 'worse' : 'same', change };
}

/** One point of the overall risk line. */
export interface OverallPoint {
  /** The day, as an ISO timestamp of the last result that day. */
  at: string;
  /** Average share of the maximum score over the checks taken so far, 0..100. */
  value: number;
}

// Local day of a timestamp, e.g. "2026-11-29", so several results on one day make one point
function dayOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The overall risk over time: after each day with results, the average of every check's latest share
export function overallSeries(assessments: Config[], log: ResultsLog): OverallPoint[] {
  const maxOf = new Map(assessments.map((a) => [a.key, a.maxScore]));
  // Every saved result of every check, oldest first
  const events = assessments
    .flatMap((a) => (log[a.key]?.history ?? []).map((entry) => ({ key: a.key, entry })))
    .sort((x, y) => x.entry.at.localeCompare(y.entry.at));

  const current = new Map<string, number>();
  const points: OverallPoint[] = [];
  for (const { key, entry } of events) {
    current.set(key, shareOf(entry.total, maxOf.get(key) ?? 0));
    const shares = [...current.values()];
    const point = { at: entry.at, value: Math.round((shares.reduce((s, v) => s + v, 0) / shares.length) * 100) };
    // A later result on the same day replaces that day's point
    if (points.length && dayOf(points[points.length - 1].at) === dayOf(entry.at)) points[points.length - 1] = point;
    else points.push(point);
  }
  return points;
}
