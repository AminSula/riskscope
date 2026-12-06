// Has a check's score gone up or down over time? A higher score always means a higher risk.

export type Trend = 'better' | 'worse' | 'same' | 'single';

export interface TrendInfo {
  trend: Trend;
  /** Latest score minus the first score (negative is better). */
  change: number;
}

// Compares the first and the latest result (oldest first in the list)
export function trendOf(totalsOldestFirst: number[]): TrendInfo {
  if (totalsOldestFirst.length < 2) return { trend: 'single', change: 0 };
  const change = totalsOldestFirst[totalsOldestFirst.length - 1] - totalsOldestFirst[0];
  return { trend: change < 0 ? 'better' : change > 0 ? 'worse' : 'same', change };
}
