import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { AssessmentConfig, AssessmentForm } from '../../models/assessment';
import { useSavedResults } from '../../hooks/useSavedResults';
import { useResultsLog } from '../../context/ResultsLogContext';
import { trendOf } from '../../utils/trend';
import { TIER_COLOR } from '../../utils/tier';
import { nudgeText } from '../../utils/date';
import { Icon } from '../Icon';
import { RiskRing } from '../RiskRing';
import styles from './CheckRow.module.scss';

interface CheckRowProps {
  config: AssessmentConfig<AssessmentForm>;
  /** Shows the bell line "Due for a re-check". */
  due?: boolean;
  /** On wide screens, show it as a card in a grid instead of a wide row. */
  tile?: boolean;
}

// One check as a row: what it is, when you last took it, which way it is moving and the result ring
export function CheckRow({ config: a, due = false, tile = false }: CheckRowProps) {
  const { t } = useTranslation();
  const { result, latest } = useSavedResults()[a.key] ?? {};
  const { log } = useResultsLog();
  const tier = result?.tier;
  const tierText = tier ? t(`assess.${a.key}.tiers.${tier.key}`) : t('home.notTaken');
  const history = log[a.key]?.history ?? [];
  const { trend, change } = trendOf(history.map((h) => h.total).reverse());

  return (
    <Link to={`/assessments/${a.key}`} className={tile ? `${styles.check} ${styles.tile}` : styles.check}>
      <span className={styles.checkIcon} aria-hidden="true">
        <Icon name={a.icon} size={22} />
      </span>
      <span className={styles.checkText}>
        <span className={styles.checkName}>{t(`assess.${a.key}.name`)}</span>
        <span className={styles.checkDesc}>{t(`assess.${a.key}.description`)}</span>
        {result && latest && (
          <span className={styles.when}>
            {due ? (
              <span className={styles.due}>
                <Icon name="bell" size={12} /> {t('reminders.due')}
              </span>
            ) : (
              nudgeText(latest.at, t)
            )}
            {trend !== 'single' && (
              <span className={styles[trend]}>
                {' · '}
                {t(`trend.${trend}`, { count: Math.abs(change) })}
              </span>
            )}
          </span>
        )}
      </span>
      <span className={styles.checkResult}>
        {result && tier ? (
          <span
            className="chip"
            style={{ color: TIER_COLOR[tier.gaugeTier].strong, background: TIER_COLOR[tier.gaugeTier].soft }}
          >
            {tierText}
          </span>
        ) : (
          <span className={styles.start}>{t('home.start')}</span>
        )}
        <RiskRing
          value={result ? result.total : null}
          max={a.maxScore}
          tier={tier?.gaugeTier}
          label={result ? t('result.gaugeLabel', { value: result.total, max: a.maxScore, tier: tierText }) : tierText}
        />
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevron-right" size={18} />
        </span>
      </span>
    </Link>
  );
}

// A plain list of check rows; with columns, a grid of cards on wide screens
export function CheckList({ label, columns, children }: { label?: string; columns?: 2 | 3; children: ReactNode }) {
  const grid = columns === 3 ? styles.cols3 : columns === 2 ? styles.cols2 : '';
  return (
    <ul className={`${styles.list} ${grid}`} aria-label={label}>
      {children}
    </ul>
  );
}
