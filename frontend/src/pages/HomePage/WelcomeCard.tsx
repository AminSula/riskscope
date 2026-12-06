import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { AssessmentConfig, AssessmentForm } from '../../models/assessment';
import { Mascot } from '../../components/Mascot';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.scss';

const STEPS = [
  { key: 'check', icon: 'list' },
  { key: 'result', icon: 'gauge' },
  { key: 'plan', icon: 'salad' },
];

// What a new user sees before the first check: how it works, and a button to start
export function WelcomeCard({ first }: { first: AssessmentConfig<AssessmentForm> }) {
  const { t } = useTranslation();
  return (
    <section className={styles.welcome} aria-labelledby="welcome-title">
      <div className={styles.welcomeHead}>
        <Mascot mood="happy" size={64} />
        <div>
          <h2 id="welcome-title">{t('home.welcome.title')}</h2>
          <p>{t('home.welcome.body')}</p>
        </div>
      </div>
      {/* The button comes before the steps, so on a phone it is on the first screen */}
      <Link to={`/assessments/${first.key}`} className="btn btn--primary">
        {t('home.welcome.start', { name: t(`assess.${first.key}.name`) })}
        <Icon name="arrow-right" size={18} />
      </Link>
      <ol className={styles.steps}>
        {STEPS.map((s, i) => (
          <li key={s.key}>
            <span className={styles.stepIcon} aria-hidden="true">
              <Icon name={s.icon} size={20} />
              <span className={styles.stepNumber}>{i + 1}</span>
            </span>
            <span className={styles.stepText}>
              <strong>{t(`home.welcome.steps.${s.key}.title`)}</strong>
              <span>{t(`home.welcome.steps.${s.key}.body`)}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
