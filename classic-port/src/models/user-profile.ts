export type SmokingStatus = '' | 'never' | 'quit-long' | 'quit-recent' | 'current';

export interface UserProfile {
  age: number | null;
  gender: '' | 'male' | 'female';
  weightKg: number | null;
  heightCm: number | null;
  /**
   * 'never'       — never smoked
   * 'quit-long'   — quit more than 12 months ago
   * 'quit-recent' — quit within the last 12 months
   * 'current'     — currently smokes
   */
  smokingStatus: SmokingStatus;
}

export const defaultProfile: UserProfile = {
  age: null,
  gender: '',
  weightKg: null,
  heightCm: null,
  smokingStatus: '',
};

/** BMI from the profile, rounded to 1 decimal — 0 when weight/height aren't usable yet. */
export function bmiOf(profile: UserProfile): number {
  if (!isInRange(profile.weightKg, RANGES.weightKg) || !isInRange(profile.heightCm, RANGES.heightCm)) return 0;
  const m = profile.heightCm! / 100;
  return +(profile.weightKg! / (m * m)).toFixed(1);
}

// ---- Plausible ranges for number answers ----
// FIX vs Angular: the Angular app treated any non-zero number as "answered" (age -5 or 900 counted),
// so impossible values could be scored. Now a number only counts as answered when it's in range,
// and the input shows a hint when it isn't.
export interface NumberRange {
  min: number;
  max: number;
  unit: string;
}

export const RANGES = {
  age: { min: 1, max: 120, unit: 'years' },
  weightKg: { min: 20, max: 350, unit: 'kg' },
  heightCm: { min: 100, max: 250, unit: 'cm' },
} satisfies Record<string, NumberRange>;

export function isInRange(value: number | null | undefined, range: NumberRange): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= range.min && value <= range.max;
}
