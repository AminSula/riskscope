import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { HistoryEntry } from '../../models/results-log';
import { ASSESSMENTS, ASSESSMENTS_BY_KEY } from '../../assessments';
import { apiFetch } from '../../api/client';
import { useResultsLog } from '../../context/ResultsLogContext';
import { useAssessmentAnswers } from '../../context/AssessmentAnswersContext';
import { savedResult } from '../../utils/assessment';
import { TIER_COLOR } from '../../utils/tier';
import { formatDate } from '../../utils/date';
import { trendOf, type Trend } from '../../utils/trend';
import { PageHeader } from '../../components/PageHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { Collapse } from '../../components/Collapse';
import { Skeleton } from '../../components/Loading';
import { Sparkline } from '../../components/TrendChart/Sparkline';
import { TrendChart } from '../../components/TrendChart';
import styles from './HistoryPage.module.scss';

type Pending = { kind: 'one'; entry: HistoryEntry } | { kind: 'check'; key: string } | null;
type Range = '3m' | '1y' | 'all';

// How far back each range reaches, in days
const RANGE_DAYS: Record<Range, number> = { '3m': 92, '1y': 366, all: Infinity };
// Icon next to each trend
const TREND_ICON: Record<Trend, string> = {
  better: 'trend-down',
  worse: 'trend-up',
  same: 'trend-flat',
  single: 'info',
};

// How each check has moved over time: a chart per check, better or worse, and every result with delete
export function HistoryPage() {
  const { t, i18n } = useTranslation();
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState('');
  // Each check's chart has its own time range; a check not in here shows all time
  const [ranges, setRanges] = useState<Record<string, Range>>({});
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [params] = useSearchParams();
  const focus = params.get('check');
  const { reload } = useResultsLog();
  const { update } = useAssessmentAnswers();

  // Loads the full history once
  useEffect(() => {
    let cancelled = false;
    apiFetch<HistoryEntry[]>('/results/history')
      .then((list) => !cancelled && setEntries(list.filter((e) => ASSESSMENTS_BY_KEY[e.key])))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  // Cards start closed; the check you came from (?check=) starts open
  const [open, setOpen] = useState<Set<string>>(() => new Set(focus ? [focus] : []));
  // Opens or closes one card
  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Coming from a result page (?check=diabetes): scroll to that check's card
  useEffect(() => {
    if (entries && focus) document.getElementById(`check-${focus}`)?.scrollIntoView({ block: 'start' });
  }, [entries, focus]);

  // Every check with results: the trend over all its results, and the results inside its chart's range (oldest first)
  const checks = ASSESSMENTS.map((config) => {
    const all = (entries ?? []).filter((e) => e.key === config.key);
    const oldestFirst = [...all].sort((a, b) => a.at.localeCompare(b.at));
    const range = ranges[config.key] ?? 'all';
    const since = Date.now() - RANGE_DAYS[range] * 86_400_000;
    const inRange = oldestFirst.filter((e) => new Date(e.at).getTime() >= since);
    return {
      config,
      all,
      oldestFirst,
      inRange,
      range,
      latest: oldestFirst[oldestFirst.length - 1],
      ...trendOf(oldestFirst.map((e) => e.total)),
    };
  }).filter((c) => c.all.length > 0);

  // How many checks went each way
  const count = (trend: Trend) => checks.filter((c) => c.trend === trend).length;

  // Deletes what the dialog asked about, then refreshes the results everywhere
  const confirmDelete = async () => {
    if (!pending || !entries) return;
    setBusy(true);
    setError('');
    try {
      const key = pending.kind === 'one' ? pending.entry.key : pending.key;
      if (pending.kind === 'one') await apiFetch(`/results/${pending.entry.id}`, { method: 'DELETE' });
      else await apiFetch(`/results/by-key/${key}`, { method: 'DELETE' });

      // Was this entry just deleted?
      const removed = (e: HistoryEntry) => (pending.kind === 'one' ? e.id === pending.entry.id : e.key === key);
      const left = entries.filter((e) => !removed(e));
      setEntries(left);
      // No results left for this check: it shows its questions again. Otherwise it shows the one before.
      if (!left.some((e) => e.key === key)) {
        update(key, (prev) => ({ answers: prev?.answers ?? ASSESSMENTS_BY_KEY[key].defaultForm, calculated: false }));
      }
      await reload();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
    setPending(null);
  };

  // A result's band name in the current language
  const tierName = (e: HistoryEntry) => t(`assess.${e.key}.tiers.${e.tierKey}`, { defaultValue: e.tierLabel });
  const pendingName = pending ? t(`assess.${pending.kind === 'one' ? pending.entry.key : pending.key}.name`) : '';

  return (
    <>
      <PageHeader icon="history" title={t('history.title')} intro={t('history.intro')} />

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {entries === null && !error && (
        <div className={styles.list}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={220} />
          ))}
        </div>
      )}

      {entries && entries.length === 0 && (
        <div className={styles.empty}>
          <Icon name="history" size={28} />
          <p>{t('history.empty')}</p>
          <Link to="/checks" className="btn btn--primary">
            {t('history.pickCheck')}
          </Link>
        </div>
      )}

      {entries && entries.length > 0 && (
        <>
          {/* How many checks got better, worse or stayed the same */}
          <div className={styles.summary}>
            {/* Only the trends at least one check has */}
            {(['better', 'worse', 'same'] as const)
              .filter((trend) => count(trend) > 0)
              .map((trend) => (
                <div key={trend} className={`${styles.stat} ${styles[trend]}`}>
                  <span className={styles.statIcon} aria-hidden="true">
                    <Icon name={TREND_ICON[trend]} size={18} />
                  </span>
                  <strong>{count(trend)}</strong>
                  <span>{t(`history.summary.${trend}`, { count: count(trend) })}</span>
                </div>
              ))}
            <div className={styles.stat}>
              <span className={styles.statIcon} aria-hidden="true">
                <Icon name="history" size={18} />
              </span>
              <strong>{entries.length}</strong>
              <span>{t('history.summary.saved', { count: entries.length })}</span>
            </div>
          </div>

          <h2 className={styles.listTitle}>{t('history.byCheck')}</h2>

          <ul className={styles.list}>
            {checks.map(({ config, all, oldestFirst, inRange, range, latest, trend, change }) => {
              const first = inRange[0];
              const last = inRange[inRange.length - 1];
              const tone = latest ? TIER_COLOR[savedResult(config, latest)!.tier.gaugeTier] : null;
              const isOpen = open.has(config.key);
              const bodyId = `history-body-${config.key}`;
              return (
                <li
                  key={config.key}
                  id={`check-${config.key}`}
                  className={focus === config.key ? `${styles.card} ${styles.focus}` : styles.card}
                >
                  <button
                    type="button"
                    className={styles.head}
                    aria-expanded={isOpen}
                    aria-controls={bodyId}
                    onClick={() => toggle(config.key)}
                  >
                    <span className={styles.icon} aria-hidden="true">
                      <Icon name={config.icon} size={20} />
                    </span>
                    <span className={styles.headText}>
                      <span className={styles.name}>{t(`assess.${config.key}.name`)}</span>
                      {latest && tone && (
                        <span className={styles.now}>
                          <span className="chip" style={{ color: tone.strong, background: tone.soft }}>
                            {tierName(latest)}
                          </span>
                          {t('result.pointsOf', { total: latest.total, max: config.maxScore })}
                        </span>
                      )}
                    </span>
                    {all.length > 1 && (
                      <Sparkline
                        className={styles.spark}
                        values={oldestFirst.map((e) => e.total)}
                        max={config.maxScore}
                      />
                    )}
                    {/* On a phone this pill drops below the name (see .trend in the styles) */}
                    <span className={`${styles.trend} ${styles[trend]}`}>
                      <Icon name={TREND_ICON[trend]} size={16} />
                      {t(`trend.${trend}`, { count: Math.abs(change) })}
                    </span>
                    <span
                      className={isOpen ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron}
                      aria-hidden="true"
                    >
                      <Icon name="chevron-down" size={18} />
                    </span>
                  </button>

                  {/* The body slides open and closed; it stays mounted so the animation is smooth both ways */}
                  <Collapse open={isOpen} id={bodyId} className={styles.collapseInner}>
                    {all.length > 1 && (
                      <div className={`segmented ${styles.range}`} role="group" aria-label={t('history.range')}>
                        {(['3m', '1y', 'all'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            aria-pressed={range === r}
                            onClick={() => setRanges((prev) => ({ ...prev, [config.key]: r }))}
                          >
                            {t(`history.ranges.${r}`)}
                          </button>
                        ))}
                      </div>
                    )}
                    {inRange.length === 0 ? (
                      <p className={styles.note}>{t('history.noneInRange')}</p>
                    ) : (
                      <>
                        <TrendChart
                          check={config.key}
                          tiers={config.tiers}
                          max={config.maxScore}
                          points={inRange.map((e) => ({ at: e.at, total: e.total, label: tierName(e) }))}
                        />
                        {inRange.length === 1 ? (
                          <p className={styles.note}>{t('history.onlyOne')}</p>
                        ) : (
                          <p className={styles.compare}>
                            <span>
                              {t('history.first')}: <strong>{first.total}</strong> · {tierName(first)} ·{' '}
                              {formatDate(first.at, i18n.language)}
                            </span>
                            <Icon name="chevron-right" size={14} />
                            <span>
                              {t('history.latest')}: <strong>{last.total}</strong> · {tierName(last)} ·{' '}
                              {formatDate(last.at, i18n.language)}
                            </span>
                          </p>
                        )}
                      </>
                    )}

                    <details className={styles.details}>
                      <summary>{t('history.allResults', { count: all.length })}</summary>
                      <ul className={styles.rows}>
                        {all.map((e) => {
                          // The colour of the band saved with the result, like its label
                          const c = TIER_COLOR[savedResult(config, e)!.tier.gaugeTier];
                          return (
                            <li key={e.id} className={styles.row}>
                              <span className={styles.date}>{formatDate(e.at, i18n.language, true)}</span>
                              <span className="chip" style={{ color: c.strong, background: c.soft }}>
                                {tierName(e)}
                              </span>
                              <span className={styles.points}>
                                {t('result.pointsOf', { total: e.total, max: config.maxScore })}
                              </span>
                              <button
                                type="button"
                                className="icon-button"
                                aria-label={t('history.deleteOne')}
                                title={t('history.deleteOne')}
                                onClick={() => setPending({ kind: 'one', entry: e })}
                              >
                                <Icon name="trash" size={16} />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      <button
                        type="button"
                        className="btn btn--small"
                        onClick={() => setPending({ kind: 'check', key: config.key })}
                      >
                        <Icon name="trash" size={15} /> {t('history.deleteCheck')}
                      </button>
                    </details>
                    <Link to={`/assessments/${config.key}`} className={styles.openCheck}>
                      {t('history.openCheck')} <Icon name="chevron-right" size={14} />
                    </Link>
                  </Collapse>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={pending !== null}
        danger
        busy={busy}
        title={
          pending?.kind === 'check'
            ? t('history.confirmCheckTitle', { name: pendingName })
            : t('history.confirmOneTitle')
        }
        confirmLabel={t('common.delete')}
        onConfirm={confirmDelete}
        onCancel={() => setPending(null)}
      >
        <p>
          {pending?.kind === 'one'
            ? t('history.confirmOneBody', {
                name: pendingName,
                date: formatDate(pending.entry.at, i18n.language, true),
              })
            : t('history.confirmCheckBody')}
        </p>
      </ConfirmDialog>
    </>
  );
}
