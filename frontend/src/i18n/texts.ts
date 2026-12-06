import type { TFunction } from 'i18next';
import type { AssessmentConfig, AssessmentForm, Measure, NumberFieldDef } from '../models/assessment';
import { isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { cmToFeetInches, toDisplay, unitFor, type Units } from '../utils/units';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';
import type { WizardStep } from '../models/wizard-step';

export function questionPrompt(
  t: TFunction,
  check: string,
  q: QuestionDef,
  form: AssessmentForm,
  profile: UserProfile,
) {
  return t(`assess.${check}.questions.${q.field}.prompt`, { context: q.context?.(form, profile) });
}

export function questionHelper(t: TFunction, check: string, field: string) {
  return t(`assess.${check}.questions.${field}.helper`, { defaultValue: '' });
}

export function optionLabel(t: TFunction, check: string, field: string, value: string) {
  return t(`assess.${check}.questions.${field}.options.${value}`);
}

export function numberPrompt(t: TFunction, check: string, nf: NumberFieldDef) {
  return t(`assess.${check}.numbers.${nf.field}.prompt`);
}

export function numberHelper(t: TFunction, check: string, nf: NumberFieldDef) {
  return t(`assess.${check}.numbers.${nf.field}.helper`, { defaultValue: '' });
}

export function pointsLabel(t: TFunction, points: number) {
  return points === 0 ? t('option.noPoints') : t('option.points', { count: points });
}

export function formatMeasure(t: TFunction, metric: number, measure: Measure, units: Units, feetInches = false) {
  if (feetInches && measure === 'length' && units === 'imperial') {
    const { ft, inch } = cmToFeetInches(metric);
    return `${ft}′${inch}″`;
  }
  return `${toDisplay(metric, measure, units)} ${t(`units.${unitFor(measure, units)}`)}`;
}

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

export function stepPrompt(t: TFunction, step: WizardStep, config: Config, form: AssessmentForm, profile: UserProfile) {
  if (step.kind === 'profile') return t(`profile.fields.${step.profileField}.prompt`);
  if (step.kind === 'tile') return questionPrompt(t, config.key, step.question, form, profile);
  return numberPrompt(t, config.key, step.numberField);
}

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
