import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { usePreferences } from '../../context/PreferencesContext';
import { buildSteps, stepPoints } from '../../utils/assessment';
import { pointsLabel, stepAnswer, stepPrompt } from '../../i18n/texts';
import styles from './AnswerList.module.scss';

// The answers a saved result is based on, read-only (to change one, take the check again)
export function AnswerList({ engine }: { engine: AssessmentEngine }) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const { config, form, profile } = engine;
  const steps = buildSteps(config, config.profileFields, form, profile);

  return (
    <>
      <p className={styles.note}>{t('question.lockedNote')}</p>
      <ol className={styles.list}>
        {steps.map((step) => {
          const points = stepPoints(step, form);
          return (
            <li key={step.id}>
              <span className={styles.prompt}>{stepPrompt(t, step, config, form, profile)}</span>
              <strong>
                {stepAnswer(t, step, config, form, profile, units) ?? t('wizard.notAnswered')}
                {points !== null && <small className={styles.points}>{pointsLabel(t, points)}</small>}
              </strong>
            </li>
          );
        })}
      </ol>
    </>
  );
}
