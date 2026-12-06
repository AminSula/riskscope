import { useMemo, useState } from 'react';
import type { AssessmentEngine } from '../hooks/useAssessment';
import { unansweredProfileFields } from '../models/profile-field';
import { buildSteps, isStepAnswered } from '../lib/assessment';
import { Mascot, type MascotMood } from './Mascot';
import { WizardStep } from './WizardStep';
import { JumpNext } from './JumpNext';

interface WizardProps {
  engine: AssessmentEngine;
  mascotMood: MascotMood;
}

/** First-time flow: one question per page with prev/next, dot progress and jump-to-next-unanswered. */
export function Wizard({ engine, mascotMood }: WizardProps) {
  const { config, form, profile } = engine;

  // Angular: wizardProfileFields = signal(this.neededProfileFields()) inside the engine — a snapshot
  // so already-answered profile fields never reappear mid-flow.
  // React: useState's *lazy initializer* runs only once, when this component mounts. That IS the
  // snapshot — no extra signal and no manual re-snapshot in reassess().
  const [profileFields] = useState(() => unansweredProfileFields(profile, config.profileFields));

  // useMemo: only rebuild the step list when its inputs change (they never do after mount here,
  // but it shows the pattern for "expensive derived value").
  const steps = useMemo(() => buildSteps(config, profileFields), [config, profileFields]);

  // The wizard position is UI state that only the wizard cares about, so it lives here —
  // not in the shared engine like in the Angular version.
  const [index, setIndex] = useState(0);
  const current = steps[Math.min(index, steps.length - 1)];
  const isLastStep = index >= steps.length - 1;
  const goTo = (i: number) => setIndex(Math.max(0, Math.min(i, steps.length - 1)));

  const jumpToNextUnanswered = () => {
    const i = steps.findIndex((s) => !isStepAnswered(s, config, form, profile));
    if (i >= 0) setIndex(i);
  };

  return (
    <div className="wizard">
      <div className="wizard__top">
        <div className="wizard__progress">
          <div className="wizard__progress-label">
            Question {index + 1} of {steps.length} · {engine.answeredCount} answered
          </div>
          <div className="wizard__dots">
            {steps.map((s, i) => (
              // FIX vs Angular: the dots were clickable <span>s (no keyboard / screen-reader access).
              <button
                key={s.number}
                type="button"
                aria-label={`Go to question ${i + 1}`}
                aria-current={i === index ? 'step' : undefined}
                className={['wizard__dot', i === index && 'is-current', isStepAnswered(s, config, form, profile) && 'is-answered']
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
        <Mascot mood={mascotMood} size={52} />
      </div>

      {/* `key` gives each step its own component instance, so per-step state (like the number
          input's "touched" flag) resets and the entrance animation replays on every step. */}
      <WizardStep key={current.number} step={current} engine={engine} />

      <div className="wizard__nav">
        <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0}>
          Previous
        </button>

        {/* Angular: three buttons with *ngIf. In JSX a ternary chain picks one. */}
        {!isLastStep ? (
          <button type="button" className="btn-accent" onClick={() => goTo(index + 1)}>
            Next
          </button>
        ) : engine.allFilled ? (
          <button type="button" className="btn-accent" onClick={engine.calculate}>
            See my result
          </button>
        ) : (
          <button type="button" className="btn-accent" disabled>
            Answer all questions to finish
          </button>
        )}
      </div>

      {!engine.allFilled && <JumpNext onJump={jumpToNextUnanswered} />}
    </div>
  );
}
