import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ASSESSMENTS_BY_KEY } from '../../assessments';
import { useSavedResults } from '../../hooks/useSavedResults';
import { useAssessmentAnswers } from '../../context/AssessmentAnswersContext';
import { useUserProfile } from '../../context/UserProfileContext';
import { tipsFor } from '../../utils/tips';
import { TIER_COLOR } from '../../utils/tier';
import { nudgeText } from '../../utils/date';
import { RiskRing } from '../../components/RiskRing';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.scss';

// A closer look at sleep: the result, your usual hours and one tip; or an invite to take the check
export function SleepSpotlight() {
  const { t } = useTranslation();
  const config = ASSESSMENTS_BY_KEY.sleep;
  const { result, latest } = useSavedResults().sleep ?? {};
  const { answers } = useAssessmentAnswers();
  const { profile } = useUserProfile();

  // Not taken yet: a short invite
  if (!result) {
    return (
      <section className={`${styles.card} ${styles.sleep}`} aria-labelledby="sleep-title">
        <div className={styles.sleepTop}>
          <span className={styles.sleepIcon} aria-hidden="true">
            <Icon name="moon" size={22} />
          </span>
          <h2 id="sleep-title">{t('home.sleep.title')}</h2>
        </div>
        <p className={styles.sleepBody}>{t('home.sleep.invite')}</p>
        <Link to="/assessments/sleep" className="btn btn--block">
          {t('home.sleep.start')}
        </Link>
      </section>
    );
  }

  const form = { ...config.defaultForm, ...answers.sleep?.answers };
  const hours = typeof form.hours === 'string' && form.hours ? form.hours : null;
  const tip = tipsFor(config, form, profile)[0];
  const tierText = t(`assess.sleep.tiers.${result.tier.key}`);
  const color = TIER_COLOR[result.tier.gaugeTier];

  return (
    <section className={`${styles.card} ${styles.sleep}`} aria-labelledby="sleep-title">
      <div className={styles.sleepTop}>
        <span className={styles.sleepIcon} aria-hidden="true">
          <Icon name="moon" size={22} />
        </span>
        <h2 id="sleep-title">{t('home.sleep.title')}</h2>
      </div>
      <div className={styles.sleepResult}>
        <RiskRing
          value={result.total}
          max={config.maxScore}
          tier={result.tier.gaugeTier}
          size={64}
          label={t('result.gaugeLabel', { value: result.total, max: config.maxScore, tier: tierText })}
        />
        <div>
          <span className="chip" style={{ color: color.strong, background: color.soft }}>
            {tierText}
          </span>
          {latest && <p className={styles.sleepWhen}>{nudgeText(latest.at, t)}</p>}
        </div>
      </div>
      {hours && (
        <dl className={styles.sleepFacts}>
          <dt>{t('home.sleep.hours')}</dt>
          <dd>{t('home.sleep.hoursValue', { value: t(`assess.sleep.questions.hours.options.${hours}`) })}</dd>
        </dl>
      )}
      <p className={styles.sleepTip}>
        <Icon name="bulb" size={16} />
        <span>{tip ? t(tip) : t('home.sleep.keepUp')}</span>
      </p>
      <Link to="/assessments/sleep" className="btn btn--block">
        {t('home.sleep.open')}
      </Link>
    </section>
  );
}
