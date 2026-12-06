import { describe, expect, it } from 'vitest';
import { weekKey, weekdayIndex } from './week';

describe('weeks', () => {
  // ISO weeks start on Monday and the Thursday decides the year
  it('gives the ISO week', () => {
    expect(weekKey(new Date(2026, 10, 28))).toBe('2026-W48');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
    expect(weekKey(new Date(2026, 0, 5))).toBe('2026-W02');
  });

  // Monday is 0, Sunday is 6
  it('counts days from Monday', () => {
    expect(weekdayIndex(new Date(2026, 10, 30))).toBe(0);
    expect(weekdayIndex(new Date(2026, 10, 29))).toBe(6);
  });
});
