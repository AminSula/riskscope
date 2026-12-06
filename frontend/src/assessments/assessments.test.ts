import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, ASSESSMENTS_BY_KEY } from '.';
import { defaultProfile, type UserProfile } from '../models/user-profile';
import { buildSteps, computeResult, scoringInputs, tierFor, visibleQuestions } from '../utils/assessment';

const profile: UserProfile = {
  age: 50,
  gender: 'male',
  weightKg: 80,
  heightCm: 180,
  smokingStatus: 'current',
  facts: {},
};

describe('every check', () => {
  it.each(ASSESSMENTS.map((a) => [a.key, a]))(
    '%s: scores 0 for the lowest answers and never above its max',
    (_key, a) => {
      // Lowest-point and highest-point answer to every question
      const pick = (best: boolean) =>
        Object.fromEntries(
          a.questions.map((q) => {
            const sorted = [...q.options].sort((x, y) => x.points - y.points);
            return [q.field, (best ? sorted[0] : sorted[sorted.length - 1]).value];
          }),
        );
      const numbers = Object.fromEntries((a.numberFields ?? []).map((nf) => [nf.field, nf.range.max]));
      const worst = computeResult(a, { ...a.defaultForm, ...pick(false), ...numbers }, profile);
      expect(worst.total).toBeLessThanOrEqual(a.maxScore);
      expect(computeResult(a, { ...a.defaultForm, ...pick(true) }, defaultProfile).total).toBe(0);
    },
  );

  it('has its last tier as the catch-all', () => {
    for (const a of ASSESSMENTS) expect(tierFor(a.tiers, 999)).toBe(a.tiers[a.tiers.length - 1]);
  });
});

describe('diabetes (AUSDRISK)', () => {
  const diabetes = ASSESSMENTS_BY_KEY.diabetes;

  it('adds age, sex, smoking, answers and waist', () => {
    const form = { ...diabetes.defaultForm, historywithdiabetes: 'yes', physicalactivity: 'no', waistMeasurement: 105 };
    // age 50 → 4, male → 3, smoking → 2, family → 3, inactive → 2, waist 102-110 → 4
    expect(computeResult(diabetes, form, profile).total).toBe(18);
  });

  it('ignores an out-of-range waist', () => {
    const form = { ...diabetes.defaultForm, waistMeasurement: 999 };
    expect(scoringInputs(diabetes, form, profile).form.waistMeasurement).toBeNull();
  });
});

describe('conditional questions', () => {
  const migraine = ASSESSMENTS_BY_KEY.migraine;
  const allergy = ASSESSMENTS_BY_KEY.allergy;

  it('migraine: "hardly ever" hides the other questions', () => {
    expect(visibleQuestions(migraine, migraine.defaultForm, profile)).toHaveLength(migraine.questions.length);
    expect(visibleQuestions(migraine, { ...migraine.defaultForm, frequency: 'none' }, profile)).toHaveLength(1);
  });

  it('migraine: answers to hidden questions do not count', () => {
    const form = { ...migraine.defaultForm, frequency: 'none', nausea: 'yes', light: 'yes' };
    expect(computeResult(migraine, form, profile).total).toBe(0);
  });

  it('allergy: asks how many weeks only for 4+ days a week', () => {
    // The question ids shown for a given answer to "days"
    const fields = (days: string) =>
      buildSteps(allergy, [], { ...allergy.defaultForm, days }, profile).map((s) => s.id);
    expect(fields('few')).not.toContain('weeks');
    expect(fields('most')).toContain('weeks');
  });

  it('numbers the steps by their visible position', () => {
    const steps = buildSteps(allergy, ['age'], { ...allergy.defaultForm, days: 'most' }, profile);
    expect(steps.map((s) => s.number)).toEqual(steps.map((_, i) => i + 1));
    expect(steps[0].id).toBe('profile:age');
  });
});
