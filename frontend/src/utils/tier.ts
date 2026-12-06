import type { GaugeTier, TierDef } from '../models/assessment';

/** CSS colour variables for each gauge tier (defined in styles/_tokens.scss). */
export const TIER_COLOR: Record<GaugeTier, { strong: string; soft: string }> = {
  low: { strong: 'var(--low)', soft: 'var(--low-soft)' },
  moderate: { strong: 'var(--moderate)', soft: 'var(--moderate-soft)' },
  high: { strong: 'var(--high)', soft: 'var(--high-soft)' },
};

/**
 * Each tier as a [from, to] slice of the 0..maxScore scale, for drawing tier zones.
 * Tiers are "total <= max", so tier i covers (previous max, its max].
 */
export function tierRanges(tiers: TierDef[], maxScore: number) {
  let from = 0;
  return tiers.map((tier) => {
    const to = Math.min(tier.max, maxScore);
    const range = { tier, from, to };
    from = to;
    return range;
  });
}
