import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TierDef } from '../../models/assessment';
import { TIER_COLOR, tierRanges } from '../../utils/tier';
import styles from './ScoreGauge.module.scss';

interface ScoreGaugeProps {
  value: number;
  max: number;
  tiers: TierDef[];
  /** The tier `value` falls in. */
  tier: TierDef;
  tierLabel: string;
}

// Gauge geometry (fixed, so worked out once)
const CX = 120;
const CY = 118;
const R = 84; // main track
const ZONE_R = R + 17; // thin outer ring showing the tier zones
const START = -120;
const END = 120;
const STROKE = 16;
const DURATION_MS = 900;

// A point on a circle around the gauge centre
function point(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

// An SVG arc path between two angles
function arc(from: number, to: number, radius = R) {
  const a = point(from, radius);
  const b = point(to, radius);
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

const TRACK = arc(START, END);
const TRACK_LENGTH = R * (((END - START) * Math.PI) / 180);

// Arc gauge with the bands drawn around it; the fill glides to the new score
export function ScoreGauge({ value, max, tiers, tier, tierLabel }: ScoreGaugeProps) {
  const { t } = useTranslation();
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  // Animates the number and fill from the old score to the new one
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }
    // Start from what's on screen now, so a change mid-animation continues smoothly.
    const from = displayRef.current;
    const start = performance.now();
    // One animation frame: eases the shown score towards the real one
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (value - from) * eased;
      displayRef.current = next;
      setDisplay(next);
      frameRef.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [value]);

  // Score → angle on the arc
  const angleFor = (v: number) => START + (Math.max(0, Math.min(max, v)) / max) * (END - START);
  const fraction = max > 0 ? Math.max(0, Math.min(1, display / max)) : 0;
  const knob = point(angleFor(display), R);
  const ranges = tierRanges(tiers, max);
  const color = TIER_COLOR[tier.gaugeTier].strong;

  return (
    <div>
      <svg
        viewBox="0 0 240 192"
        className={styles.svg}
        role="img"
        aria-label={t('result.gaugeLabel', { value, max, tier: tierLabel })}
      >
        {/* tier zones: a thin outer ring, so the whole scale stays visible under the fill */}
        {ranges.map(({ tier: zone, from, to }) => (
          <path
            key={zone.key}
            d={arc(angleFor(from) + (from > 0 ? 1.2 : 0), angleFor(to), ZONE_R)}
            className={zone.key === tier.key ? `${styles.zone} ${styles.current}` : styles.zone}
            style={{ stroke: TIER_COLOR[zone.gaugeTier].strong }}
          />
        ))}
        <path d={TRACK} className={styles.track} />
        {/* the fill */}
        <path
          d={TRACK}
          className={styles.fill}
          style={{ stroke: color, strokeDasharray: TRACK_LENGTH, strokeDashoffset: TRACK_LENGTH * (1 - fraction) }}
        />
        {/* where each tier starts, labelled with its first score */}
        {ranges.slice(1).map(({ tier: zone, from }) => {
          const label = point(angleFor(from) + 0.6, ZONE_R + 12);
          return (
            <text
              key={zone.key}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className={styles.tick}
            >
              {Math.floor(from) + 1}
            </text>
          );
        })}
        <circle cx={knob.x} cy={knob.y} r={STROKE / 2 + 2} className={styles.knob} style={{ stroke: color }} />
        <text x={CX} y={CY - 4} textAnchor="middle" className={styles.value} style={{ fill: color }}>
          {Math.round(display)}
        </text>
        <text x={CX} y={CY + 22} textAnchor="middle" className={styles.caption}>
          {t('result.ofPoints', { max })}
        </text>
      </svg>
    </div>
  );
}
