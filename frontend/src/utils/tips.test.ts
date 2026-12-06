import { describe, expect, it } from 'vitest';
import { ASSESSMENTS_BY_KEY } from '../assessments';
import type { UserProfile } from '../models/user-profile';
import { tipsFor } from './tips';

const profile: UserProfile = {
  age: 40,
  gender: 'female',
  weightKg: 95,
  heightCm: 165,
  smokingStatus: 'current',
  facts: {},
};

describe('tipsFor', () => {
  it('picks tips from the answers and the profile', () => {
    const heart = ASSESSMENTS_BY_KEY.heart;
    const tips = tipsFor(heart, { ...heart.defaultForm, activity: 'no', family: 'yes' }, profile);
    expect(tips).toContain('assess.heart.tips.activity');
    expect(tips).toContain('assess.heart.tips.family');
    expect(tips).toContain('tips.smoking');
    expect(tips).toContain('tips.weight');
  });

  it('gives no migraine tips to someone without headaches', () => {
    const migraine = ASSESSMENTS_BY_KEY.migraine;
    expect(tipsFor(migraine, { ...migraine.defaultForm, frequency: 'none' }, profile)).toEqual([]);
  });
});

describe('tip texts', () => {
  it('exist for every tip a check can give', async () => {
    const { default: i18n } = await import('../i18n');
    const { ASSESSMENTS } = await import('../assessments');
    for (const a of ASSESSMENTS) {
      // The worst answer to every question gives the most tips
      const form = Object.fromEntries(
        a.questions.map((q) => [q.field, [...q.options].sort((x, y) => y.points - x.points)[0].value]),
      );
      for (const key of tipsFor(a, { ...a.defaultForm, ...form, waistMeasurement: 120 }, profile)) {
        expect(i18n.exists(key), key).toBe(true);
      }
    }
  });
});
