// Pure helpers used by useAssessment and the wizard. No React in here at all — plain functions
// are the easiest thing to test and reuse.
import type { AssessmentConfig, AssessmentForm, TierDef } from '../models/assessment';
import { PROFILE_FIELD_META, isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { isInRange, type UserProfile } from '../models/user-profile';
import type { WizardStep } from '../models/wizard-step';

export function isFieldAnswered(config: AssessmentConfig<AssessmentForm>, form: AssessmentForm, field: string): boolean {
  const numberField = config.numberFields?.find((nf) => nf.field === field);
  const value = form[field];
  if (numberField) return isInRange(typeof value === 'number' ? value : null, numberField.range);
  return value !== '' && value != null;
}

export function tierFor(tiers: TierDef[], total: number): TierDef {
  return tiers.find((t) => total <= t.max) ?? tiers[tiers.length - 1];
}

/**
 * The ordered list of wizard steps: the shared profile fields that still need answering,
 * then this assessment's own questions, then its number fields.
 */
export function buildSteps(config: AssessmentConfig<AssessmentForm>, profileFields: ProfileFieldKey[]): WizardStep[] {
  const steps: Omit<WizardStep, 'number'>[] = [
    ...profileFields.map((pf) => ({ kind: 'profile' as const, profileField: pf, ...PROFILE_FIELD_META[pf] })),
    ...config.questions.map((q) => ({ kind: 'tile' as const, ...q })),
    ...(config.numberFields ?? []).map((nf) => ({ kind: 'number' as const, ...nf })),
  ];
  // Numbers reflect the visible position, since already-answered profile fields are left out.
  return steps.map((s, i) => ({ ...s, number: i + 1 }) as WizardStep);
}

export function isStepAnswered(
  step: WizardStep,
  config: AssessmentConfig<AssessmentForm>,
  form: AssessmentForm,
  profile: UserProfile,
): boolean {
  if (step.kind === 'profile') return isProfileFieldAnswered(profile, step.profileField);
  return isFieldAnswered(config, form, step.field);
}
