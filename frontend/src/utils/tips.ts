import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { bmiOf, type UserProfile } from '../models/user-profile';
import { scoringInputs } from './assessment';

/**
 * Translation keys of the tips that fit these answers: the assessment's own tips first,
 * then profile tips (smoking, weight) when the assessment uses those profile fields.
 */
export function tipsFor(
  config: AssessmentConfig<AssessmentForm>,
  form: AssessmentForm,
  profile: UserProfile,
): string[] {
  const clean = scoringInputs(config, form, profile);
  const own = (config.tips?.(clean.form, clean.profile) ?? []).map((k) => `assess.${config.key}.tips.${k}`);
  const shared: string[] = [];
  if (config.profileFields.includes('smoking') && profile.smokingStatus === 'current') shared.push('tips.smoking');
  if (config.profileFields.includes('weight-height')) {
    const bmi = bmiOf(clean.profile);
    if (bmi >= 25) shared.push('tips.weight');
    else if (bmi > 0 && bmi < 18.5) shared.push('tips.underweight');
  }
  return [...own, ...shared];
}
