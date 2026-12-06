import { useEffect, useRef, useState } from 'react';
import type { GaugeTier } from '../models/assessment';

interface ScoreGaugeProps {
  value: number;
  max: number;
  tier: GaugeTier;
  tierLabel?: string;
}

// Geometry doesn't depend on props, so it lives outside the component (computed once).
const CX = 100;
const CY = 95;
const R = 78;
const START_ANGLE = -110;
const END_ANGLE = 110;
const DURATION_MS = 700;

function polarToCartesian(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

function describeArc(startAngle: number, endAngle: number) {
  const start = polarToCartesian(startAngle, R);
  const end = polarToCartesian(endAngle, R);
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${R} ${R} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

const TRACK_PATH = describeArc(START_ANGLE, END_ANGLE);
const TRACK_LENGTH = R * (((END_ANGLE - START_ANGLE) * Math.PI) / 180);
const START_LABEL = polarToCartesian(START_ANGLE, R + 20);
const END_LABEL = polarToCartesian(END_ANGLE, R + 20);

export function ScoreGauge({ value, max, tier, tierLabel }: ScoreGaugeProps) {
  // The number currently drawn — tweens toward `value`.
  const [displayValue, setDisplayValue] = useState(0);

  // useRef = a mutable box that survives re-renders *without* causing one.
  // Angular: these were plain class fields (private animFrame).
  const displayRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  // Angular: ngOnChanges(changes) { if ('value' in changes) animateTo(...) } + ngOnDestroy.
  // React: an effect with [value] as its dependency runs after every render where value changed.
  // The function it returns is the cleanup — React calls it before the next run and on unmount.
  useEffect(() => {
    // FIX vs Angular: Angular started from `previousValue`, so if the score changed mid-animation
    // the gauge jumped back before tweening. Starting from what's on screen right now is smooth.
    const from = displayRef.current;
    const to = value;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      const next = Math.round(from + (to - from) * eased);
      displayRef.current = next;
      setDisplayValue(next);
      frameRef.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    frameRef.current = requestAnimationFrame(step);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [value]);

  const fraction = max > 0 ? Math.max(0, Math.min(1, displayValue / max)) : 0;
  const dashOffset = TRACK_LENGTH * (1 - fraction);

  return (
    <div className={`score-gauge tier-${tier}`}>
      <svg viewBox="0 0 200 150" className="score-gauge__svg" role="img" aria-label={`${value} of ${max} points`}>
        <path d={TRACK_PATH} className="score-gauge__track" />
        <path
          d={TRACK_PATH}
          className="score-gauge__progress"
          style={{ strokeDasharray: TRACK_LENGTH, strokeDashoffset: dashOffset }}
        />
        <text x={START_LABEL.x} y={START_LABEL.y} textAnchor="middle" className="score-gauge__scale-label">
          0
        </text>
        <text x={END_LABEL.x} y={END_LABEL.y} textAnchor="middle" className="score-gauge__scale-label">
          {max}
        </text>
        <text x="100" y="88" textAnchor="middle" className="score-gauge__value-text">
          {displayValue}
        </text>
        <text x="100" y="108" textAnchor="middle" className="score-gauge__caption-text">
          points
        </text>
      </svg>
      {tierLabel && <div className="score-gauge__tier">{tierLabel}</div>}
    </div>
  );
}
