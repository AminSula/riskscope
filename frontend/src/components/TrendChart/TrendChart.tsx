import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TierDef } from '../../models/assessment';
import { TIER_COLOR, tierRanges } from '../../utils/tier';
import { tierFor } from '../../utils/assessment';
import { formatDate } from '../../utils/date';
import styles from './TrendChart.module.scss';

export interface TrendPoint {
  at: string;
  total: number;
  label: string; // the band's name, e.g. "High risk"
}

interface TrendChartProps {
  /** Oldest first. */
  points: TrendPoint[];
  tiers: TierDef[];
  max: number;
  check: string;
}

// Chart height and the space around the plot, in pixels. The width follows the card.
const H = 200;
const LEFT = 34;
const RIGHT = 14;
const TOP = 12;
const BOTTOM = 26;

// Score over time for one check, over the coloured result bands. Points are spaced by their real dates.
export function TrendChart({ points, tiers, max, check }: TrendChartProps) {
  const { t, i18n } = useTranslation();
  const gradient = useId();
  const [hover, setHover] = useState<number | null>(null);
  // The chart is drawn at its real width, so its labels keep their size on a phone
  const box = useRef<HTMLElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    // Redraws when the card gets wider or narrower
    const observer = new ResizeObserver(([entry]) => setW(Math.max(260, Math.round(entry.contentRect.width))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const times = points.map((p) => new Date(p.at).getTime());
  const first = Math.min(...times);
  const last = Math.max(...times);
  const span = last - first || 1;
  // Date → x (a single point sits in the middle)
  const x = (i: number) =>
    points.length === 1 ? (LEFT + W - RIGHT) / 2 : LEFT + ((times[i] - first) / span) * (W - LEFT - RIGHT);
  // Score → y (0 at the bottom)
  const y = (v: number) => TOP + (1 - Math.min(max, Math.max(0, v)) / max) * (H - TOP - BOTTOM);

  const line = points.map((p, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(p.total).toFixed(1)}`).join(' ');
  const area = `${line} L ${x(points.length - 1).toFixed(1)} ${H - BOTTOM} L ${x(0).toFixed(1)} ${H - BOTTOM} Z`;
  const bands = tierRanges(tiers, max);
  // Date labels: first and last, plus the middle one when there's room (not on a narrow phone)
  const dateTicks =
    points.length > 2 && W >= 420
      ? [0, Math.floor((points.length - 1) / 2), points.length - 1]
      : points.length > 1
        ? [0, points.length - 1]
        : [0];
  const shown = hover !== null ? points[hover] : null;

  return (
    <figure className={styles.chart} ref={box}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className={styles.svg}
        role="img"
        aria-label={t('history.chartLabel', {
          name: t(`assess.${check}.name`),
          count: points.length,
          from: points[0].total,
          to: points[points.length - 1].total,
        })}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* The result bands, faint, with their top score on the left */}
        {bands.map(({ tier, from, to }) => (
          <g key={tier.key}>
            <rect
              x={LEFT}
              width={W - LEFT - RIGHT}
              y={y(to)}
              height={Math.max(0, y(from) - y(to))}
              style={{ fill: TIER_COLOR[tier.gaugeTier].soft }}
              opacity={0.5}
            />
            <text x={LEFT - 6} y={y(to) + 4} className={styles.axis} textAnchor="end">
              {to}
            </text>
          </g>
        ))}
        <text x={LEFT - 6} y={y(0)} className={styles.axis} textAnchor="end">
          0
        </text>

        {points.length > 1 && (
          <>
            <path d={area} fill={`url(#${gradient})`} className={styles.area} />
            <path d={line} className={styles.line} pathLength={1} />
          </>
        )}

        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={TOP} y2={H - BOTTOM} className={styles.guide} />}

        {points.map((p, i) => (
          <circle
            key={p.at}
            cx={x(i)}
            cy={y(p.total)}
            r={hover === i ? 6.5 : i === points.length - 1 ? 5.5 : 4}
            className={styles.dot}
            style={{ fill: TIER_COLOR[tierFor(tiers, p.total).gaugeTier].strong, animationDelay: `${300 + i * 60}ms` }}
          />
        ))}

        {/* Wide invisible strips, so hovering (or tapping) anywhere near a point picks it */}
        {points.map((p, i) => {
          const left = i === 0 ? LEFT : (x(i - 1) + x(i)) / 2;
          const right = i === points.length - 1 ? W - RIGHT : (x(i) + x(i + 1)) / 2;
          return (
            <rect
              key={`hit-${p.at}`}
              x={left}
              y={TOP}
              width={Math.max(1, right - left)}
              height={H - TOP - BOTTOM}
              fill="transparent"
              onPointerEnter={() => setHover(i)}
              onPointerDown={() => setHover(i)}
            />
          );
        })}

        {dateTicks.map((i) => (
          <text
            key={`d-${i}`}
            x={x(i)}
            y={H - 8}
            className={styles.axis}
            textAnchor={points.length === 1 ? 'middle' : i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
          >
            {formatDate(points[i].at, i18n.language)}
          </text>
        ))}
      </svg>

      {shown && hover !== null && (
        <div
          className={styles.tip}
          style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(shown.total) / H) * 100}%` }}
          aria-hidden="true"
        >
          <strong>{t('result.pointsOf', { total: shown.total, max })}</strong>
          <span>{shown.label}</span>
          <span>{formatDate(shown.at, i18n.language, true)}</span>
        </div>
      )}
    </figure>
  );
}
