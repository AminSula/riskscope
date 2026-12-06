// Builds the translation keys of a check's texts, so components don't repeat the key layout
import type { TFunction } from 'i18next';
import type { AssessmentConfig, AssessmentForm, Measure, NumberFieldDef } from '../models/assessment';
import { isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { cmToFeetInches, toDisplay, unitFor, type Units } from '../utils/units';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';
import type { WizardStep } from '../models/wizard-step';

// The question text (with a variant such as "_female" when the question has one)
export function questionPrompt(
  t: TFunction,
  check: string,
  q: QuestionDef,
  form: AssessmentForm,
  profile: UserProfile,
) {
  return t(`assess.${check}.questions.${q.field}.prompt`, { context: q.context?.(form, profile) });
}

// The small help text under a question, or '' if it has none
export function questionHelper(t: TFunction, check: string, field: string) {
  return t(`assess.${check}.questions.${field}.helper`, { defaultValue: '' });
}

// The text of one answer
export function optionLabel(t: TFunction, check: string, field: string, value: string) {
  return t(`assess.${check}.questions.${field}.options.${value}`);
}

// The text of a number question
export function numberPrompt(t: TFunction, check: string, nf: NumberFieldDef) {
  return t(`assess.${check}.numbers.${nf.field}.prompt`);
}

// The help text of a number question, or '' if it has none
export function numberHelper(t: TFunction, check: string, nf: NumberFieldDef) {
  return t(`assess.${check}.numbers.${nf.field}.helper`, { defaultValue: '' });
}

// "+2 points" or "no points" next to an answer
export function pointsLabel(t: TFunction, points: number) {
  return points === 0 ? t('option.noPoints') : t('option.points', { count: points });
}

// A length or weight in the user's units, e.g. "70 kg", "154.3 lb" or "5′9″" for a height
export function formatMeasure(t: TFunction, metric: number, measure: Measure, units: Units, feetInches = false) {
  if (feetInches && measure === 'length' && units === 'imperial') {
    const { ft, inch } = cmToFeetInches(metric);
    return `${ft}′${inch}″`;
  }
  return `${toDisplay(metric, measure, units)} ${t(`units.${unitFor(measure, units)}`)}`;
}

// The answer to one shared profile question as text, or null if not answered
export function profileValue(t: TFunction, field: ProfileFieldKey, profile: UserProfile, units: Units): string | null {
  if (!isProfileFieldAnswered(profile, field)) return null;
  switch (field) {
    case 'age':
      return t('profile.ageValue', { count: profile.age! });
    case 'gender':
      return t(`profile.gender.${profile.gender}`);
    case 'weight-height':
      return `${formatMeasure(t, profile.weightKg!, 'weight', units)} · ${formatMeasure(t, profile.heightCm!, 'length', units, true)}`;
    case 'smoking':
      return t(`profile.smoking.${profile.smokingStatus}`);
  }
}

type Config = AssessmentConfig<AssessmentForm>;

// The question text of one wizard step (a profile, answer-tile or number question)
export function stepPrompt(t: TFunction, step: WizardStep, config: Config, form: AssessmentForm, profile: UserProfile) {
  if (step.kind === 'profile') return t(`profile.fields.${step.profileField}.prompt`);
  if (step.kind === 'tile') return questionPrompt(t, config.key, step.question, form, profile);
  return numberPrompt(t, config.key, step.numberField);
}

// The picked answer of one wizard step as text, or null when it has none yet
export function stepAnswer(
  t: TFunction,
  step: WizardStep,
  config: Config,
  form: AssessmentForm,
  profile: UserProfile,
  units: Units,
): string | null {
  if (step.kind === 'profile') return profileValue(t, step.profileField, profile, units);
  const value = form[step.id];
  if (step.kind === 'tile') return value ? optionLabel(t, config.key, step.id, String(value)) : null;
  if (typeof value !== 'number') return null;
  const nf = step.numberField;
  return nf.measure ? formatMeasure(t, value, nf.measure, units) : String(value);
}
