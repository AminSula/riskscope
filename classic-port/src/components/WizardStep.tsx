import type { WizardStep as Step } from '../models/wizard-step';
import type { AssessmentEngine } from '../hooks/useAssessment';
import { Icon } from './Icon';
import { OptionTile } from './OptionTile';
import { NumberInput } from './NumberInput';
import { ProfileFieldInput } from './ProfileFieldInput';

/** Renders one wizard step's prompt + input, whatever kind it is. */
export function WizardStep({ step, engine }: { step: Step; engine: AssessmentEngine }) {
  return (
    <div className="wizard-step">
      {step.icon && (
        <div className="wizard-step__icon">
          <Icon name={step.icon} size={38} />
        </div>
      )}
      <h3 className="wizard-step__prompt">{step.prompt}</h3>
      {'helper' in step && step.helper && <p className="wizard-step__helper">{step.helper}</p>}
      <div className="wizard-step__body">
        <StepInput step={step} engine={engine} />
      </div>
    </div>
  );
}

// Angular: [ngSwitch]="step.kind". A small component with a switch reads the same way,
// and TypeScript narrows `step` inside each case (step.options only exists for 'tile').
function StepInput({ step, engine }: { step: Step; engine: AssessmentEngine }) {
  switch (step.kind) {
    case 'profile':
      return <ProfileFieldInput field={step.profileField} centered />;
    case 'tile':
      return step.options.map((opt) => (
        <OptionTile
          key={opt.value}
          label={opt.label}
          points={opt.points}
          selected={engine.form[step.field] === opt.value}
          onSelect={() => engine.setField(step.field, opt.value)}
        />
      ));
    case 'number': {
      const value = engine.form[step.field];
      return (
        <NumberInput
          className="wizard-step__input"
          value={typeof value === 'number' ? value : null}
          onChange={(v) => engine.setField(step.field, v)}
          placeholder={step.placeholder}
          range={step.range}
        />
      );
    }
  }
}
