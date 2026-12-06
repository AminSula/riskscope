import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { usePreferences } from '../../context/PreferencesContext';
import { buildSteps } from '../../utils/assessment';
import { stepAnswer, stepPrompt } from '../../i18n/texts';
import styles from './ScrollView.module.scss';

// Next to a saved result: every answer it was based on, read-only (to change one, take the check again)
export function ScrollView({ engine }: { engine: AssessmentEngine }) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const { config, form, profile } = engine;
  const steps = buildSteps(config, config.profileFields, form, profile);

  return (
    <section className={styles.panel} aria-labelledby="answers-title">
      <div className={styles.head}>
        <h2 className={styles.title} id="answers-title">
          {t('question.yourAnswers')}
        </h2>
        <p className={styles.sub}>{t('question.lockedNote')}</p>
      </div>

      <ol className={styles.list}>
        {steps.map((step) => (
          <li key={step.id}>
            <span className={styles.number}>{step.number}</span>
            <div className={styles.text}>
              <span className={styles.prompt}>{stepPrompt(t, step, config, form, profile)}</span>
              <strong>{stepAnswer(t, step, config, form, profile, units) ?? t('wizard.notAnswered')}</strong>
            </div>
          </li>
        ))}
      </ol>

      <button type="button" className="btn" onClick={engine.takeAgain}>
        {t('result.takeAgain')}
      </button>
    </section>
  );
}
