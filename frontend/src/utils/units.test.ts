import { describe, expect, it } from 'vitest';
import { cmToFeetInches, feetInchesToCm, fromDisplay, toDisplay, unitFor } from './units';

describe('units', () => {
  it('leaves metric values alone', () => {
    expect(toDisplay(70, 'weight', 'metric')).toBe(70);
    expect(fromDisplay(175, 'length', 'metric')).toBe(175);
  });

  it('converts kg and lb both ways', () => {
    expect(toDisplay(70, 'weight', 'imperial')).toBe(154.3);
    expect(fromDisplay(154.3, 'weight', 'imperial')).toBe(70);
  });

  it('converts cm and inches both ways', () => {
    expect(toDisplay(90, 'length', 'imperial')).toBe(35.4);
    expect(fromDisplay(35.4, 'length', 'imperial')).toBe(89.9);
  });

  it('splits a height into feet and inches and back', () => {
    expect(cmToFeetInches(175)).toEqual({ ft: 5, inch: 9 });
    expect(feetInchesToCm(5, 9)).toBe(175.3);
  });

  it('names the unit', () => {
    expect(unitFor('weight', 'imperial')).toBe('lb');
    expect(unitFor('length', 'metric')).toBe('cm');
  });
});
