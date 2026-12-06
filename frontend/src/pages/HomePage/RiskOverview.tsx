import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ASSESSMENTS } from '../../assessments';
import { useSavedResults } from '../../hooks/useSavedResults';
import { useResultsLog } from '../../context/ResultsLogContext';
import { lastChange } from '../../utils/dashboard';
import { RiskRing } from '../../components/RiskRing';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.scss';

/** The arrow for each direction: down is better (a lower score is a lower risk). */
const ARROW = { better: 'trend-down', worse: 'trend-up', same: 'trend-flat' } as const;

// Every check as a round meter, with an arrow showing how it moved since the result before
export function RiskOverview() {
  const { t } = useTranslation();
  const results = useSavedResults();
  const { log } = useResultsLog();

  return (
    <section className={styles.card} aria-labelledby="overview-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="overview-title">{t('home.overview.title')}</h2>
          <p>{t('home.overview.body')}</p>
        </div>
        <Link to="/checks">{t('home.overview.allChecks')}</Link>
      </div>
      <ul className={styles.meters}>
        {ASSESSMENTS.map((a) => {
          const result = results[a.key]?.result;
          const tierText = result ? t(`assess.${a.key}.tiers.${result.tier.key}`) : t('home.notTaken');
          const change = result ? lastChange(log[a.key]?.history ?? []) : null;
          return (
            <li key={a.key}>
              <Link to={`/assessments/${a.key}`} className={styles.meter}>
                <RiskRing
                  value={result ? result.total : null}
                  max={a.maxScore}
                  tier={result?.tier.gaugeTier}
                  size={76}
                  label={
                    result ? t('result.gaugeLabel', { value: result.total, max: a.maxScore, tier: tierText }) : tierText
                  }
                />
                <span className={styles.meterName}>{t(`assess.${a.key}.name`)}</span>
                <span className={styles.meterTier}>{result ? tierText : t('home.start')}</span>
                {result && (
                  <span className={change ? styles[change.trend] : styles.first}>
                    {change ? (
                      <>
                        <Icon name={ARROW[change.trend]} size={14} />
                        {change.trend === 'same'
                          ? t('trend.same')
                          : t(`trend.${change.trend}`, { count: Math.abs(change.change) })}
                        <span className="visually-hidden"> {t('home.overview.sinceLast')}</span>
                      </>
                    ) : (
                      t('home.overview.first')
                    )}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
