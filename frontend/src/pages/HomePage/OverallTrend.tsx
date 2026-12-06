import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ASSESSMENTS } from '../../assessments';
import { useResultsLog } from '../../context/ResultsLogContext';
import { overallSeries } from '../../utils/dashboard';
import { formatDate } from '../../utils/date';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.scss';

const W = 320;
const H = 96;
const PAD = 8;

// A small line of the overall risk over time, with the latest value large; links to History
export function OverallTrend() {
  const { t, i18n } = useTranslation();
  const { log } = useResultsLog();
  // The last 12 days with results, so the line stays readable
  const points = overallSeries(ASSESSMENTS, log).slice(-12);
  const [hover, setHover] = useState<number | null>(null);
  if (points.length === 0) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const change = last.value - first.value;
  // Formats a date in the current language
  const date = (iso: string) => formatDate(iso, i18n.language);
  // Spreads the points across the width; a higher risk sits higher (0..100% fills the height)
  const xy = points.map((p, i) => ({
    x: PAD + (points.length === 1 ? (W - PAD * 2) / 2 : (i / (points.length - 1)) * (W - PAD * 2)),
    y: H - PAD - (p.value / 100) * (H - PAD * 2),
  }));
  const line = xy.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `${PAD},${H - PAD} ${line} ${xy[xy.length - 1].x},${H - PAD}`;
  const shown = hover ?? points.length - 1;
  const direction = change < 0 ? 'better' : change > 0 ? 'worse' : 'same';

  return (
    <section className={styles.card} aria-labelledby="trend-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="trend-title">{t('home.trend.title')}</h2>
          <p>{t('home.trend.body')}</p>
        </div>
        <Link to="/history">{t('home.seeHistory')}</Link>
      </div>

      <div className={styles.trendHead}>
        <strong className={styles.trendValue}>{points[shown].value}%</strong>
        <span className={styles.trendNote}>
          {hover !== null ? (
            date(points[hover].at)
          ) : points.length < 2 ? (
            t('home.trend.single')
          ) : (
            <span className={styles[direction]}>
              <Icon
                name={direction === 'better' ? 'trend-down' : direction === 'worse' ? 'trend-up' : 'trend-flat'}
                size={14}
              />
              {t(`home.trend.${direction}`, { count: Math.abs(change), date: date(first.at) })}
            </span>
          )}
        </span>
      </div>

      {points.length > 1 && (
        <svg
          className={styles.trendChart}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={t('home.trend.chart', { count: points.length, from: first.value, value: last.value })}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
        >
          {/* Faint guide lines at 0%, 50% and 100% */}
          {[0, 0.5, 1].map((f) => (
            <line
              key={f}
              x1={PAD}
              x2={W - PAD}
              y1={PAD + f * (H - PAD * 2)}
              y2={PAD + f * (H - PAD * 2)}
              className={styles.grid}
            />
          ))}
          <polygon points={area} className={styles.trendArea} />
          <polyline points={line} className={styles.trendLine} vectorEffect="non-scaling-stroke" />
          {hover !== null && (
            <line
              x1={xy[hover].x}
              x2={xy[hover].x}
              y1={PAD}
              y2={H - PAD}
              className={styles.cross}
              vectorEffect="non-scaling-stroke"
            />
          )}
          {/* Wide invisible strips make each point easy to hover, or to tap on a phone */}
          {xy.map((p, i) => {
            const half = (W - PAD * 2) / Math.max(1, points.length - 1) / 2;
            return (
              <rect
                key={points[i].at}
                x={p.x - half}
                y={0}
                width={half * 2}
                height={H}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerDown={() => setHover(i)}
              >
                <title>{t('home.trend.point', { date: date(points[i].at), value: points[i].value })}</title>
              </rect>
            );
          })}
        </svg>
      )}
      {points.length > 1 && (
        <div className={styles.trendAxis} aria-hidden="true">
          <span>{date(first.at)}</span>
          <span>{date(last.at)}</span>
        </div>
      )}
    </section>
  );
}
