import type { AssessmentConfig, AssessmentForm, GaugeTier } from '../models/assessment';
import type { ResultEntry, ResultsLog } from '../models/results-log';
import type { DueCheck } from './reminders';
import type { Trend } from './trend';
import { calendarDaysSince } from './date';

type Config = AssessmentConfig<AssessmentForm>;

export interface TakenCheck {
  config: Config;
  total: number;
  tier: GaugeTier;
}

export type FocusReason = 'due' | 'high' | 'moderate' | 'new' | 'allGood';

export interface Focus {
  config: Config;
  reason: FocusReason;
  days?: number;
}

export function shareOf(total: number, max: number): number {
  return max > 0 ? Math.min(1, Math.max(0, total / max)) : 0;
}

// Today's focus: overdue first, then highest risk, then not taken; if all is fine, the oldest check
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

export interface SoonCheck {
  config: Config;
  daysLeft: number;
}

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

export interface Change {
  trend: Exclude<Trend, 'single'>;
  change: number;
}

export function lastChange(historyNewestFirst: ResultEntry[]): Change | null {
  if (historyNewestFirst.length < 2) return null;
  const change = historyNewestFirst[0].total - historyNewestFirst[1].total;
  return { trend: change < 0 ? 'better' : change > 0 ? 'worse' : 'same', change };
}

export interface OverallPoint {
  at: string;
  value: number;
}

function dayOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The overall risk over time: after each day with results, the average of every check's latest share
export function overallSeries(assessments: Config[], log: ResultsLog): OverallPoint[] {
  const maxOf = new Map(assessments.map((a) => [a.key, a.maxScore]));
  const events = assessments
    .flatMap((a) => (log[a.key]?.history ?? []).map((entry) => ({ key: a.key, entry })))
    .sort((x, y) => x.entry.at.localeCompare(y.entry.at));

  const current = new Map<string, number>();
  const points: OverallPoint[] = [];
  for (const { key, entry } of events) {
    current.set(key, shareOf(entry.total, maxOf.get(key) ?? 0));
    const shares = [...current.values()];
    const point = { at: entry.at, value: Math.round((shares.reduce((s, v) => s + v, 0) / shares.length) * 100) };
    if (points.length && dayOf(points[points.length - 1].at) === dayOf(entry.at)) points[points.length - 1] = point;
    else points.push(point);
  }
  return points;
}
