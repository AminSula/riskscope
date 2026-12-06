import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { unansweredProfileFields } from '../../models/profile-field';
import { buildSteps, isStepAnswered } from '../../utils/assessment';
import { knownFacts } from '../../utils/facts';
import { usePreferences } from '../../context/PreferencesContext';
import { stepAnswer } from '../../i18n/texts';
import { WizardStep } from '../WizardStep';
import { WizardIntro } from './WizardIntro';
import { WizardReview } from './WizardReview';
import styles from './Wizard.module.scss';

type Phase = 'intro' | 'questions' | 'review';

export function Wizard({ engine }: { engine: AssessmentEngine }) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const { config, form, profile } = engine;
  const retaking = engine.latest !== null;
  const [opened] = useState(() => ({ form, profile }));

  const [profileFields] = useState(() => unansweredProfileFields(profile, config.profileFields));
  const [knownFields] = useState(() => new Set(knownFacts(config, profile).map((q) => q.field)));
  const [askAgain, setAskAgain] = useState(false);

  // Rebuilt on every answer, since conditional questions can appear or disappear
  const steps = buildSteps(config, profileFields, form, profile).filter(
    (s) => askAgain || s.kind !== 'tile' || !knownFields.has(s.id),
  );
  const numbered = steps.map((s, i) => ({ ...s, number: i + 1 }));

  const [phase, setPhase] = useState<Phase>(retaking ? 'review' : 'intro');
  const [rawIndex, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const index = Math.min(rawIndex, numbered.length - 1);
  const current = numbered[index];
  const answered = numbered.map((s) => isStepAnswered(s, config, form, profile));
  const currentAnswered = current ? answered[index] : false;
  const isLastStep = index === numbered.length - 1;

  const goTo = (i: number) => {
    setDirection(i < index ? -1 : 1);
    setIndex(Math.max(0, Math.min(i, numbered.length - 1)));
  };

  const next = () => {
    if (!currentAnswered) return;
    if (isLastStep) setPhase('review');
    else goTo(index + 1);
  };

  const back = () => (index === 0 ? setPhase(retaking ? 'review' : 'intro') : goTo(index - 1));

  // Keyboard: 1-9 picks an answer, Enter goes on, ← goes back
  const keys = useRef({ next, back });
  keys.current = { next, back };
  useEffect(() => {
    if (phase !== 'questions') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT';
      // Enter on an answer tile or in a number box means "next"; on other buttons it presses them
      if (e.key === 'Enter' && (typing || target.tagName !== 'BUTTON' || target.hasAttribute('data-option'))) {
        e.preventDefault();
        keys.current.next();
      } else if (typing) return;
      else if (e.key === 'ArrowLeft') keys.current.back();
      else if (/^[1-9]$/.test(e.key)) {
        const options = document.querySelectorAll<HTMLButtonElement>('[data-wizard-answers] [data-option]');
        options[Number(e.key) - 1]?.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const start = () => {
    const firstOpen = answered.indexOf(false);
    if (firstOpen === -1 && numbered.length > 0 && answered.some(Boolean)) {
      setPhase('review');
      return;
    }
    setDirection(1);
    setIndex(Math.max(0, firstOpen));
    setPhase(numbered.length ? 'questions' : 'review');
  };

  if (phase === 'intro') {
    return (
      <WizardIntro
        engine={engine}
        stepCount={numbered.length}
        started={answered.some(Boolean)}
        knownFields={[...knownFields]}
        askAgain={askAgain}
        onAskAgain={setAskAgain}
        onStart={start}
      />
    );
  }

  if (phase === 'review' || !current) {
    const reviewSteps = retaking ? buildSteps(config, config.profileFields, form, profile) : numbered;
    const changed = new Set(
      reviewSteps
        .filter(
          (s) =>
            stepAnswer(t, s, config, opened.form, opened.profile, units) !==
            stepAnswer(t, s, config, form, profile, units),
        )
        .map((s) => s.id),
    );
    return (
      <WizardReview
        engine={engine}
        steps={reviewSteps}
        answered={reviewSteps.map((s) => isStepAnswered(s, config, form, profile))}
        changed={changed}
        knownCount={retaking || askAgain ? 0 : knownFields.size}
        retaking={retaking}
        onOneByOne={() => {
          setAskAgain(true);
          setDirection(1);
          setIndex(0);
          setPhase('questions');
        }}
        onBack={() => {
          setDirection(-1);
          setIndex(numbered.length - 1);
          setPhase('questions');
        }}
      />
    );
  }

  const progress = (answered.filter(Boolean).length / numbered.length) * 100;

  return (
    <div className={styles.wizard}>
      <div className={styles.top}>
        <span className={styles.count}>{t('question.of', { number: index + 1, total: numbered.length })}</span>
        <div
          className={styles.bar}
          role="progressbar"
          aria-label={t('question.questions')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <WizardStep key={current.id} step={current} engine={engine} direction={direction} />

      <div className={styles.nav}>
        <button type="button" className="btn" onClick={back}>
          {t('question.back')}
        </button>
        <button type="button" className="btn btn--primary" onClick={next} disabled={!currentAnswered}>
          {isLastStep ? t('question.toReview') : t('question.next')}
        </button>
      </div>
      <p className={styles.hint}>{t('question.keyboardHint')}</p>
    </div>
  );
}
