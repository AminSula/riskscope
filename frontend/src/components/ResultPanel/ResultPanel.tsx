import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { useResultsLog } from '../../context/ResultsLogContext';
import { TIER_COLOR } from '../../utils/tier';
import { tipsFor } from '../../utils/tips';
import { formatDate } from '../../utils/date';
import { lastChange } from '../../utils/dashboard';
import { ScoreGauge } from '../ScoreGauge';
import { HistoryChart } from '../HistoryChart';
import { Icon } from '../Icon';
import { AnswerList } from '../AnswerList';
import { Mascot, moodForTier } from '../Mascot';
import styles from './ResultPanel.module.scss';

/** At most this many tips on the result page; the Plan page has the rest. */
export const TOP_TIPS = 3;

// The saved result, read-only: one calm column on a phone, score left and the rest right on a wide screen
export function ResultPanel({ engine }: { engine: AssessmentEngine }) {
  const { t, i18n } = useTranslation();
  const { config, total, tier, tierLabel, form, profile, latest } = engine;
  const { log, retry } = useResultsLog();
  const history = log[config.key]?.history ?? [];
  const tips = tipsFor(config, form, profile).slice(0, TOP_TIPS);
  const change = lastChange(history);
  const tone = TIER_COLOR[tier.gaugeTier];

  return (
    <div className={styles.page}>
      {/* On a wide screen the score sits on the left and stays in view; on a phone it is simply first */}
      <div className={styles.side}>
        <section className={styles.hero} aria-labelledby="result-title">
          <div className={styles.head}>
            <h2 className={styles.title} id="result-title">
              {t(`assess.${config.key}.resultTitle`)}
            </h2>
            <Mascot mood={moodForTier(tier.gaugeTier)} size={40} />
          </div>

          <ScoreGauge value={total} max={config.maxScore} tiers={config.tiers} tier={tier} tierLabel={tierLabel} />
          <p className={styles.tier} style={{ color: tone.strong, background: tone.soft }}>
            {tierLabel}
          </p>
          <p className={styles.meaning}>{t(`result.meaning.${tier.gaugeTier}`)}</p>

          {latest?.failed && (
            <p className={styles.unsaved} role="alert">
              <Icon name="info" size={14} />
              {t('result.notSaved')}
              <button type="button" className="link-button" onClick={() => retry(config.key)}>
                {t('result.retrySave')}
              </button>
            </p>
          )}
          {latest && !latest.failed && (
            <p className={styles.meta}>
              <Icon name="lock" size={14} />
              {t('result.savedOn', { date: formatDate(latest.at, i18n.language) })}
              {change && (
                <span className={styles[change.trend]}>
                  {' · '}
                  {t(`trend.${change.trend}`, { count: Math.abs(change.change) })}
                </span>
              )}
            </p>
          )}
          <Actions engine={engine} className={styles.actionsWide} />
        </section>
      </div>

      <div className={styles.main}>
        {tips.length > 0 && (
          <section className={styles.card} aria-labelledby="todo-title">
            <h3 className={styles.subtitle} id="todo-title">
              <Icon name="bulb" size={16} /> {t('result.doTitle')}
            </h3>
            <ul className={styles.tips}>
              {tips.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
            <Link to="/plan" className={styles.more}>
              {t('result.fullPlan')} <Icon name="chevron-right" size={14} />
            </Link>
          </section>
        )}

        <Actions engine={engine} className={styles.actionsNarrow} />

        <div className={styles.folds}>
          <Fold icon="info" title={t('result.meaningTitle')}>
            <div className={styles.advice}>
              <AdviceView engine={engine} />
            </div>
          </Fold>
          <Fold icon="list" title={t('question.yourAnswers')}>
            <AnswerList engine={engine} />
          </Fold>
          <Fold icon="history" title={t('result.overTime')}>
            <HistoryChart history={history} tiers={config.tiers} max={config.maxScore} />
            {history.length > 0 && (
              <Link to={`/history?check=${config.key}`} className={styles.more}>
                {t('result.allResults')} <Icon name="chevron-right" size={14} />
              </Link>
            )}
          </Fold>
        </div>

        <Disclaimer check={config.key} hasFootnote={config.hasFootnote} />
      </div>
    </div>
  );
}

// Take again and Print: inside the score card on a wide screen, under the tips on a phone
function Actions({ engine, className }: { engine: AssessmentEngine; className: string }) {
  const { t } = useTranslation();
  return (
    <div className={`${styles.actions} ${className}`}>
      <button type="button" className="btn btn--primary" onClick={engine.takeAgain}>
        <Icon name="refresh" size={16} /> {t('result.takeAgain')}
      </button>
      <button type="button" className="btn" onClick={() => window.print()}>
        <Icon name="printer" size={16} /> {t('result.print')}
      </button>
    </div>
  );
}

// A section that starts folded; the title opens and closes it
function Fold({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <details className={styles.fold}>
      <summary>
        <Icon name={icon} size={16} />
        <span>{title}</span>
        <Icon name="chevron-down" size={16} />
      </summary>
      <div className={styles.foldBody}>{children}</div>
    </details>
  );
}

// The check's full advice, with the extra part shown in a soft box (on screen and when printing)
export function AdviceView({ engine }: { engine: AssessmentEngine }) {
  const { config, total, tier, form, profile } = engine;
  const { Advice } = config;

  // Extra advice, shown in a soft box
  const details = (content: ReactNode) => <div className={styles.adviceDetails}>{content}</div>;
  // A highlighted note
  const callout = (content: ReactNode) => (
    <p className={styles.callout}>
      <Icon name="info" size={16} />
      <span>{content}</span>
    </p>
  );

  return <Advice total={total} tierKey={tier.key} form={form} profile={profile} details={details} callout={callout} />;
}

// "Tips for you": advice picked from your own answers
export function TipList({ tips }: { tips: string[] }) {
  const { t } = useTranslation();
  if (tips.length === 0) return null;
  return (
    <section className={styles.section}>
      <h3 className={styles.subtitle}>
        <Icon name="bulb" size={16} /> {t('result.tips')}
      </h3>
      <ul className={styles.tips}>
        {tips.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </section>
  );
}

// The check's footnote (if any) and the "not a diagnosis" note
export function Disclaimer({ check, hasFootnote }: { check: string; hasFootnote?: boolean }) {
  const { t } = useTranslation();
  return (
    <p className={styles.note}>
      {hasFootnote && <>{t(`assess.${check}.footnote`)} </>}
      {t('result.disclaimer')}
    </p>
  );
}
