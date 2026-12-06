import { describe, expect, it } from 'vitest';
import { buildPlan } from './plan';
import { defaultProfile } from '../models/user-profile';

describe('buildPlan', () => {
  it('gives no tips for low results and a healthy profile', () => {
    expect(buildPlan([{ key: 'diabetes', tier: 'low' }], defaultProfile, 22)).toEqual([]);
  });

  it('picks low-salt eating and walking for high blood pressure', () => {
    const ids = buildPlan([{ key: 'hypertension', tier: 'high' }], defaultProfile, 22).map((t) => t.id);
    expect(ids).toContain('lowSalt');
    expect(ids).toContain('walk30');
  });

  it('lists a shared tip once, with every reason', () => {
    const plan = buildPlan(
      [
        { key: 'diabetes', tier: 'moderate' },
        { key: 'hypertension', tier: 'moderate' },
      ],
      defaultProfile,
      27,
    );
    const walk = plan.filter((t) => t.id === 'walk30');
    expect(walk).toHaveLength(1);
    expect(walk[0].reasons.map((r) => r.kind)).toEqual(['check', 'check', 'bmi']);
  });

  it('asks to see a doctor only when a high result is behind the tip', () => {
    const plan = buildPlan(
      [
        { key: 'sleep', tier: 'moderate' },
        { key: 'heart', tier: 'high' },
      ],
      defaultProfile,
      22,
    );
    expect(plan.find((t) => t.id === 'strength')?.doctor).toBe(true);
    expect(plan.find((t) => t.id === 'screens')?.doctor).toBe(false);
  });

  it('adds quit-smoking help for smokers', () => {
    const plan = buildPlan([], { ...defaultProfile, smokingStatus: 'current' }, 0);
    expect(plan.map((t) => t.id)).toEqual(['smokingQuit']);
  });
});
