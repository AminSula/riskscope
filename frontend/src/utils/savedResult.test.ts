import { describe, expect, it } from 'vitest';
import { ASSESSMENTS_BY_KEY } from '../assessments';
import { savedResult } from './assessment';
import type { ResultEntry } from '../models/results-log';

const diabetes = ASSESSMENTS_BY_KEY.diabetes;
const [low, , high] = diabetes.tiers;

// A saved history entry for the diabetes check
const entry = (total: number, tierKey: string): ResultEntry => ({
  id: 1,
  total,
  tierKey,
  tierLabel: tierKey,
  at: '2026-12-01T10:00:00Z',
});

describe('savedResult (the locked result shown after "See my result")', () => {
  it('is null when the check has no saved result', () => {
    expect(savedResult(diabetes, null)).toBeNull();
    expect(savedResult(diabetes, undefined)).toBeNull();
  });

  it('gives back exactly the saved score and band', () => {
    const result = savedResult(diabetes, entry(high.max, high.key));
    expect(result?.total).toBe(high.max);
    expect(result?.tier.key).toBe(high.key);
  });

  it('keeps the saved band instead of working it out again from the score', () => {
    expect(savedResult(diabetes, entry(0, high.key))?.tier.key).toBe(high.key);
  });

  it('falls back to the band for the score when the saved band no longer exists', () => {
    expect(savedResult(diabetes, entry(0, 'gone'))?.tier.key).toBe(low.key);
  });
});
