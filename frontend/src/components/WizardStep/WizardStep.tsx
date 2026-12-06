import { useTranslation } from 'react-i18next';
import type { WizardStep as Step } from '../../models/wizard-step';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { numberHelper, numberPrompt, optionLabel, questionHelper, questionPrompt } from '../../i18n/texts';
import { Icon } from '../Icon';
import { OptionTile } from '../OptionTile';
import { NumberInput } from '../NumberInput';
import { ProfileFieldInput } from '../ProfileFieldInput';
import styles from './WizardStep.module.scss';

interface WizardStepProps {
  step: Step;
  engine: AssessmentEngine;
  /** 1 when moving forward, -1 when going back: the side the question slides in from. */
  direction?: 1 | -1;
}

// The question text and help text of a step
function stepTexts(step: Step, engine: AssessmentEngine, t: ReturnType<typeof useTranslation>['t']) {
  const { config, form, profile } = engine;
  switch (step.kind) {
    case 'profile':
      return {
        icon: step.icon,
        prompt: t(`profile.fields.${step.profileField}.prompt`),
        helper: t('question.profileHelper'),
      };
    case 'tile':
      return {
        icon: step.question.icon,
        prompt: questionPrompt(t, config.key, step.question, form, profile),
        helper: questionHelper(t, config.key, step.question.field),
      };
    case 'number':
      return {
        icon: step.numberField.icon,
        prompt: numberPrompt(t, config.key, step.numberField),
        helper: numberHelper(t, config.key, step.numberField),
      };
  }
}

// One question page: the question and the right kind of input. Nothing moves on by itself.
export function WizardStep({ step, engine, direction = 1 }: WizardStepProps) {
  const { t } = useTranslation();
  const { icon, prompt, helper } = stepTexts(step, engine, t);
  return (
    <div className={styles.step} data-direction={direction < 0 ? 'back' : 'forward'}>
      <div className={styles.head}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            <Icon name={icon} size={22} />
          </span>
        )}
        <h2 className={styles.prompt} id="wizard-prompt">
          {prompt}
        </h2>
      </div>
      {helper && <p className={styles.helper}>{helper}</p>}
      <div className={styles.body} role="group" aria-labelledby="wizard-prompt" data-wizard-answers>
        <StepInput step={step} engine={engine} />
      </div>
    </div>
  );
}

// The answers of a step: profile input, answer tiles or a number box
function StepInput({ step, engine }: Omit<WizardStepProps, 'direction'>) {
  const { t } = useTranslation();
  const check = engine.config.key;
  switch (step.kind) {
    case 'profile':
      return <ProfileFieldInput field={step.profileField} shortcuts />;
    case 'tile': {
      const { field, options } = step.question;
      return options.map((opt, i) => (
        <OptionTile
          key={opt.value}
          label={optionLabel(t, check, field, opt.value)}
          shortcut={i + 1}
          selected={engine.form[field] === opt.value}
          onSelect={() => engine.setField(field, opt.value)}
        />
      ));
    }
    case 'number': {
      const nf = step.numberField;
      const value = engine.form[nf.field];
      return (
        <div className="measure">
          <NumberInput
            autoFocus
            value={typeof value === 'number' ? value : null}
            onChange={(v) => engine.setField(nf.field, v)}
            range={nf.range}
            measure={nf.measure}
            example={nf.example}
            ariaLabel={numberPrompt(t, check, nf)}
          />
        </div>
      );
    }
  }
}
