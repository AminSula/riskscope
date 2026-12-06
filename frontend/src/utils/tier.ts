import type { GaugeTier, TierDef } from '../models/assessment';

export const TIER_COLOR: Record<GaugeTier, { strong: string; soft: string }> = {
  low: { strong: 'var(--low)', soft: 'var(--low-soft)' },
  moderate: { strong: 'var(--moderate)', soft: 'var(--moderate-soft)' },
  high: { strong: 'var(--high)', soft: 'var(--high-soft)' },
};

/** Each tier as a (previous max, its max] slice of the scale, for drawing zones */
export function tierRanges(tiers: TierDef[], maxScore: number) {
  let from = 0;
  return tiers.map((tier) => {
    const to = Math.min(tier.max, maxScore);
    const range = { tier, from, to };
    from = to;
    return range;
  });
}
