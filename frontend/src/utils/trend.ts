export type Trend = 'better' | 'worse' | 'same' | 'single';

export interface TrendInfo {
  trend: Trend;
  change: number;
}

export function trendOf(totalsOldestFirst: number[]): TrendInfo {
  if (totalsOldestFirst.length < 2) return { trend: 'single', change: 0 };
  const change = totalsOldestFirst[totalsOldestFirst.length - 1] - totalsOldestFirst[0];
  return { trend: change < 0 ? 'better' : change > 0 ? 'worse' : 'same', change };
}
