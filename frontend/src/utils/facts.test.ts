import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, ASSESSMENTS_BY_KEY } from '../assessments';
import { defaultProfile } from '../models/user-profile';
import { factQuestions, knownFacts, withFacts } from './facts';

const diabetes = ASSESSMENTS_BY_KEY.diabetes;

describe('lasting answers', () => {
  it('lays saved facts over the form', () => {
    const profile = { ...defaultProfile, facts: { familyDiabetes: 'yes' } };
    const form = withFacts(diabetes, { ...diabetes.defaultForm, historywithdiabetes: 'no' }, profile);
    expect(form.historywithdiabetes).toBe('yes');
  });

  it('ignores unknown values', () => {
    const profile = { ...defaultProfile, facts: { familyDiabetes: 'maybe' } };
    expect(knownFacts(diabetes, profile)).toEqual([]);
    expect(withFacts(diabetes, diabetes.defaultForm, profile).historywithdiabetes).toBe('');
  });

  it('lists every lasting question once', () => {
    const keys = factQuestions(ASSESSMENTS).map((f) => f.question.fact);
    expect(keys).toEqual([
      'descent',
      'birthplace',
      'familyDiabetes',
      'highGlucoseEver',
      'familyHeart',
      'familyBloodPressure',
    ]);
  });
});
