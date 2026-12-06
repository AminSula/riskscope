import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import type { WizardStep } from '../../models/wizard-step';
import { ReviewItem } from './ReviewItem';
import styles from './Wizard.module.scss';

interface WizardReviewProps {
  engine: AssessmentEngine;
  steps: WizardStep[];
  answered: boolean[];
  changed: Set<string>;
  knownCount: number;
  retaking: boolean;
  onOneByOne: () => void;
  onBack: () => void;
}

export function WizardReview({
  engine,
  steps,
  answered,
  changed,
  knownCount,
  retaking,
  onOneByOne,
  onBack,
}: WizardReviewProps) {
  const { t } = useTranslation();
  const missing = answered.filter((a) => !a).length;
  const [openId, setOpenId] = useState<string | null>(null);

  // A changed answer can bring up a new question: open it right away so it gets answered
  const seen = useRef(new Set(steps.map((s) => s.id)));
  useEffect(() => {
    const fresh = steps.find((s, i) => !seen.current.has(s.id) && !answered[i]);
    steps.forEach((s) => seen.current.add(s.id));
    if (fresh) setOpenId(fresh.id);
  }, [steps, answered]);

  return (
    <div className={`${styles.wizard} ${styles.panel}`}>
      <h2 className={styles.introTitle}>{t(retaking ? 'wizard.againTitle' : 'wizard.reviewTitle')}</h2>
      <p className={styles.introMeta}>{t(retaking ? 'wizard.againBody' : 'wizard.reviewBody')}</p>

      <ol className={styles.review}>
        {steps.map((step, i) => (
          <ReviewItem
            key={step.id}
            step={step}
            engine={engine}
            answered={answered[i]}
            changed={changed.has(step.id)}
            open={openId === step.id}
            onOpen={() => setOpenId(step.id)}
            onClose={() => setOpenId((id) => (id === step.id ? null : id))}
          />
        ))}
      </ol>

      {knownCount > 0 && <p className={styles.reviewNote}>{t('wizard.alsoUsed', { count: knownCount })}</p>}

      <div className={styles.nav}>
        {retaking ? (
          <button type="button" className="link-button" onClick={engine.backToResult}>
            {t('wizard.backToResult')}
          </button>
        ) : (
          <button type="button" className="btn" onClick={onBack}>
            {t('question.back')}
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={engine.calculate} disabled={missing > 0}>
          {missing > 0 ? t('question.left', { count: missing }) : t('question.seeResult')}
        </button>
      </div>
      {retaking && (
        <p className={styles.backLink}>
          <button type="button" className="link-button" onClick={onOneByOne}>
            {t('wizard.oneByOne')}
          </button>
        </p>
      )}
    </div>
  );
}
