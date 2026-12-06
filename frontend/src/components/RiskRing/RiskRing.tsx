import { useEffect, useState } from 'react';
import type { GaugeTier } from '../../models/assessment';
import { TIER_COLOR } from '../../utils/tier';
import styles from './RiskRing.module.scss';

interface RiskRingProps {
  /** null: the check hasn't been taken yet. */
  value: number | null;
  max: number;
  tier?: GaugeTier;
  size?: number;
  /** Read out by screen readers, e.g. "15 of 38 points: High risk". */
  label: string;
}

const STROKE = 7;

// A round meter: the coloured part grows to the share of the maximum score
export function RiskRing({ value, max, tier, size = 68, label }: RiskRingProps) {
  const r = (size - STROKE) / 2;
  const length = 2 * Math.PI * r;
  const share = value === null ? 0 : Math.min(1, Math.max(0, value / max));
  // Starts empty and fills on the next frame, so the ring sweeps in
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(share));
    return () => cancelAnimationFrame(id);
  }, [share]);

  return (
    <span className={styles.ring} style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className={value === null ? `${styles.track} ${styles.empty}` : styles.track}
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={STROKE}
        />
        {value !== null && (
          <circle
            className={styles.bar}
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={STROKE}
            strokeDasharray={length}
            strokeDashoffset={length * (1 - Math.max(shown, 0.02))}
            style={{ stroke: tier ? TIER_COLOR[tier].strong : 'var(--brand)' }}
          />
        )}
      </svg>
      <span className={styles.center} aria-hidden="true">
        {value === null ? (
          <span className={styles.dash}>–</span>
        ) : (
          <>
            <strong>{value}</strong>
            <span>/{max}</span>
          </>
        )}
      </span>
    </span>
  );
}
