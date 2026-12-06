import { useTranslation } from 'react-i18next';
import type { ResultEntry } from '../../models/results-log';
import type { TierDef } from '../../models/assessment';
import { TIER_COLOR, tierRanges } from '../../utils/tier';
import { tierFor } from '../../utils/assessment';
import { formatDate } from '../../utils/date';
import styles from './HistoryChart.module.scss';

const W = 300;
const H = 96;
const PAD_X = 10;
const PAD_Y = 10;

// A small line chart of your past results for one check, over the band colours
export function HistoryChart({ history, tiers, max }: { history: ResultEntry[]; tiers: TierDef[]; max: number }) {
  const { t, i18n } = useTranslation();
  if (history.length < 2) return <p className={styles.caption}>{t('result.firstResult')}</p>;

  const points = [...history].reverse(); // oldest → newest, left → right
  // Result number → x position
  const x = (i: number) => PAD_X + (i / (points.length - 1)) * (W - PAD_X * 2);
  // Score → y position (0 at the bottom)
  const y = (v: number) => PAD_Y + (1 - Math.min(max, Math.max(0, v)) / max) * (H - PAD_Y * 2);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.total)}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const change = last.total - first.total;

  return (
    <figure className={styles.history}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={styles.svg}
        role="img"
        aria-label={t('result.chartLabel', { count: points.length, from: first.total, to: last.total })}
      >
        {tierRanges(tiers, max).map(({ tier, from, to }) => (
          <rect
            key={tier.key}
            x={0}
            width={W}
            y={y(to)}
            height={y(from) - y(to)}
            style={{ fill: TIER_COLOR[tier.gaugeTier].soft }}
            opacity={0.55}
          />
        ))}
        <path d={line} className={styles.line} />
        {points.map((p, i) => (
          <circle
            key={p.id ?? p.at}
            cx={x(i)}
            cy={y(p.total)}
            r={i === points.length - 1 ? 4.5 : 3}
            style={{ fill: TIER_COLOR[tierFor(tiers, p.total).gaugeTier].strong }}
          />
        ))}
      </svg>
      <figcaption className={styles.caption}>
        {t('result.since', { count: points.length, date: formatDate(first.at, i18n.language) })}{' '}
        {change === 0 ? t('result.noChange') : t(change > 0 ? 'result.up' : 'result.down', { count: Math.abs(change) })}
      </figcaption>
    </figure>
  );
}
