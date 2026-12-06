// Pure helpers used by useAssessment, the wizard and the pages. No React in here: plain functions
// are the easiest thing to test and reuse.
import type { AssessmentConfig, AssessmentForm, NumberFieldDef, TierDef } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { PROFILE_FIELD_ICON, isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { RANGES, isInRange, type UserProfile } from '../models/user-profile';
import type { ResultEntry } from '../models/results-log';
import type { WizardStep } from '../models/wizard-step';

type Config = AssessmentConfig<AssessmentForm>;

// The questions that apply right now (conditional ones only when their rule says so)
export function visibleQuestions(config: Config, form: AssessmentForm, profile: UserProfile): QuestionDef[] {
  return config.questions.filter((q) => !q.showIf || q.showIf(form, profile));
}

// The number questions that apply right now
export function visibleNumberFields(config: Config, form: AssessmentForm, profile: UserProfile): NumberFieldDef[] {
  return (config.numberFields ?? []).filter((nf) => !nf.showIf || nf.showIf(form, profile));
}

// Checks if one question of this assessment has a usable answer
export function isFieldAnswered(config: Config, form: AssessmentForm, field: string): boolean {
  const numberField = config.numberFields?.find((nf) => nf.field === field);
  const value = form[field];
  if (numberField) return isInRange(typeof value === 'number' ? value : null, numberField.range);
  return value !== '' && value != null;
}

// Finds the band a score falls in
export function tierFor(tiers: TierDef[], total: number): TierDef {
  return tiers.find((t) => total <= t.max) ?? tiers[tiers.length - 1];
}

/**
 * The ordered list of wizard steps: the shared profile fields that still need answering,
 * then this assessment's questions that apply, then its number fields.
 */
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
  // Numbers follow the visible position, since answered profile fields and hidden questions are left out.
  return steps.map((s, i) => ({ ...s, number: i + 1 }) as WizardStep);
}

// Checks if one wizard step has been answered
export function isStepAnswered(step: WizardStep, config: Config, form: AssessmentForm, profile: UserProfile): boolean {
  if (step.kind === 'profile') return isProfileFieldAnswered(profile, step.profileField);
  return isFieldAnswered(config, form, step.id);
}

/**
 * The values actually used for scoring. Out-of-range numbers and answers to hidden questions count
 * as "no answer", so a half-typed value (age 900) or a stale hidden answer never changes the score.
 */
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

// Works out the score and band from the answers and profile
export function computeResult(config: Config, form: AssessmentForm, profile: UserProfile) {
  const clean = scoringInputs(config, form, profile);
  const total = config.computeTotal(clean.form, clean.profile);
  return { total, tier: tierFor(config.tiers, total) };
}

/**
 * The saved result of a check, taken from its newest history entry (null if it has none).
 * It never changes when answers or the profile change later: only "See my result" makes a new one.
 */
export function savedResult(config: Config, latest: ResultEntry | null | undefined) {
  if (!latest) return null;
  // The saved band, or the band for the saved score if that band no longer exists
  const tier = config.tiers.find((t) => t.key === latest.tierKey) ?? tierFor(config.tiers, latest.total);
  return { total: latest.total, tier };
}

// The points the picked answer of an answer-tile step gives, or null for other steps and open ones
export function stepPoints(step: WizardStep, form: AssessmentForm): number | null {
  if (step.kind !== 'tile') return null;
  return step.question.options.find((o) => o.value === form[step.id])?.points ?? null;
}
