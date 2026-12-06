import { describe, expect, it } from 'vitest';
import { RANGES, isInRange } from '../models/user-profile';

describe('age range', () => {
  it('takes whole years from 18 to 120 only', () => {
    expect(isInRange(42, RANGES.age)).toBe(true);
    expect(isInRange(42.5, RANGES.age)).toBe(false);
    expect(isInRange(17, RANGES.age)).toBe(false);
    expect(isInRange(120, RANGES.age)).toBe(true);
  });

  it('still allows decimals for weight', () => {
    expect(isInRange(72.5, RANGES.weightKg)).toBe(true);
  });
});
