import { describe, expect, it } from 'vitest';
import { trendOf } from './trend';

describe('trendOf', () => {
  it('needs two results to show a trend', () => {
    expect(trendOf([5])).toEqual({ trend: 'single', change: 0 });
  });

  it('a lower score is an improvement', () => {
    expect(trendOf([12, 9, 7])).toEqual({ trend: 'better', change: -5 });
  });

  it('a higher score is a worsening', () => {
    expect(trendOf([3, 8])).toEqual({ trend: 'worse', change: 5 });
  });

  it('compares the first and last, not the middle', () => {
    expect(trendOf([4, 10, 4]).trend).toBe('same');
  });
});
