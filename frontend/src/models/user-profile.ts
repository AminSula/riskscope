export type SmokingStatus = '' | 'never' | 'quit-long' | 'quit-recent' | 'current';

export interface UserProfile {
  age: number | null;
  gender: '' | 'male' | 'female';
  weightKg: number | null;
  heightCm: number | null;
  smokingStatus: SmokingStatus;
  facts: Record<string, string>;
}

export const defaultProfile: UserProfile = {
  age: null,
  gender: '',
  weightKg: null,
  heightCm: null,
  smokingStatus: '',
  facts: {},
};

export function bmiOf(profile: UserProfile): number {
  if (!isInRange(profile.weightKg, RANGES.weightKg) || !isInRange(profile.heightCm, RANGES.heightCm)) return 0;
  const m = profile.heightCm! / 100;
  return +(profile.weightKg! / (m * m)).toFixed(1);
}

// A number only counts as answered inside its range (age 900 is a typo)
export interface NumberRange {
  min: number;
  max: number;
  unit: string;
  whole?: boolean;
}

export const RANGES = {
  age: { min: 18, max: 120, unit: 'years', whole: true },
  weightKg: { min: 20, max: 350, unit: 'kg' },
  heightCm: { min: 100, max: 250, unit: 'cm' },
} satisfies Record<string, NumberRange>;

export function isInRange(value: number | null | undefined, range: NumberRange): boolean {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= range.min &&
    value <= range.max &&
    (!range.whole || Number.isInteger(value))
  );
}
