import type { AssessmentConfig, AssessmentForm, NumberFieldDef, TierDef } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { PROFILE_FIELD_ICON, isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { RANGES, isInRange, type UserProfile } from '../models/user-profile';
import type { ResultEntry } from '../models/results-log';
import type { WizardStep } from '../models/wizard-step';

type Config = AssessmentConfig<AssessmentForm>;

export function visibleQuestions(config: Config, form: AssessmentForm, profile: UserProfile): QuestionDef[] {
  return config.questions.filter((q) => !q.showIf || q.showIf(form, profile));
}

export function visibleNumberFields(config: Config, form: AssessmentForm, profile: UserProfile): NumberFieldDef[] {
  return (config.numberFields ?? []).filter((nf) => !nf.showIf || nf.showIf(form, profile));
}

export function isFieldAnswered(config: Config, form: AssessmentForm, field: string): boolean {
  const numberField = config.numberFields?.find((nf) => nf.field === field);
  const value = form[field];
  if (numberField) return isInRange(typeof value === 'number' ? value : null, numberField.range);
  return value !== '' && value != null;
}

export function tierFor(tiers: TierDef[], total: number): TierDef {
  return tiers.find((t) => total <= t.max) ?? tiers[tiers.length - 1];
}

export function buildSteps(
  config: Config,
  profileFields: ProfileFieldKey[],
  form: AssessmentForm,
  profile: UserProfile,
): WizardStep[] {
  const steps: Omit<WizardStep, 'number'>[] = [
    ...profileFields.map((pf) => ({
      kind: 'profile' as const,
      id: `profile:${pf}`,
      profileField: pf,
      icon: PROFILE_FIELD_ICON[pf],
    })),
    ...visibleQuestions(config, form, profile).map((q) => ({ kind: 'tile' as const, id: q.field, question: q })),
    ...visibleNumberFields(config, form, profile).map((nf) => ({
      kind: 'number' as const,
      id: nf.field,
      numberField: nf,
    })),
  ];
  return steps.map((s, i) => ({ ...s, number: i + 1 }) as WizardStep);
}

export function isStepAnswered(step: WizardStep, config: Config, form: AssessmentForm, profile: UserProfile): boolean {
  if (step.kind === 'profile') return isProfileFieldAnswered(profile, step.profileField);
  return isFieldAnswered(config, form, step.id);
}

/** Out-of-range numbers and hidden answers count as no answer, so they never change the score */
export function scoringInputs(config: Config, form: AssessmentForm, profile: UserProfile) {
  const cleanProfile: UserProfile = {
    ...profile,
    age: isInRange(profile.age, RANGES.age) ? profile.age : null,
    weightKg: isInRange(profile.weightKg, RANGES.weightKg) ? profile.weightKg : null,
    heightCm: isInRange(profile.heightCm, RANGES.heightCm) ? profile.heightCm : null,
  };
  const cleanForm: AssessmentForm = { ...form };
  for (const q of config.questions) {
    if (q.showIf && !q.showIf(form, cleanProfile)) cleanForm[q.field] = '';
  }
  for (const nf of config.numberFields ?? []) {
    const v = form[nf.field];
    const shown = !nf.showIf || nf.showIf(form, cleanProfile);
    cleanForm[nf.field] = shown && typeof v === 'number' && isInRange(v, nf.range) ? v : null;
  }
  return { form: cleanForm, profile: cleanProfile };
}

export function computeResult(config: Config, form: AssessmentForm, profile: UserProfile) {
  const clean = scoringInputs(config, form, profile);
  const total = config.computeTotal(clean.form, clean.profile);
  return { total, tier: tierFor(config.tiers, total) };
}

export function savedResult(config: Config, latest: ResultEntry | null | undefined) {
  if (!latest) return null;
  // The saved band, or the band for the saved score if that band no longer exists
  const tier = config.tiers.find((t) => t.key === latest.tierKey) ?? tierFor(config.tiers, latest.total);
  return { total: latest.total, tier };
}

export function stepPoints(step: WizardStep, form: AssessmentForm): number | null {
  if (step.kind !== 'tile') return null;
  return step.question.options.find((o) => o.value === form[step.id])?.points ?? null;
}
