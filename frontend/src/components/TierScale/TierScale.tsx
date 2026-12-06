import type { TierDef } from '../../models/assessment';
import { TIER_COLOR, tierRanges } from '../../utils/tier';
import styles from './TierScale.module.scss';

interface TierScaleProps {
  tiers: TierDef[];
  max: number;
  /** null: only the scale, no marker (check not taken yet). */
  value: number | null;
}

// A thin bar split into the result bands, with a marker at your score
export function TierScale({ tiers, max, value }: TierScaleProps) {
  const pct = value === null ? null : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={styles.scale} aria-hidden="true">
      {tierRanges(tiers, max).map(({ tier, from, to }) => (
        <span
          key={tier.key}
          className={styles.zone}
          style={{ width: `${((to - from) / max) * 100}%`, background: TIER_COLOR[tier.gaugeTier].soft }}
        />
      ))}
      {pct !== null && <span className={styles.marker} style={{ left: `${pct}%` }} />}
    </div>
  );
}
