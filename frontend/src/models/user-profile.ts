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
  /**
   * Answers that don't change over time (family history, descent, ...), keyed by QuestionDef.fact.
   * Asked once in a check, then reused so rechecks skip them. Editable on the Profile page.
   */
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

/** BMI from the profile, rounded to 1 decimal — 0 when weight/height aren't usable yet. */
export function bmiOf(profile: UserProfile): number {
  if (!isInRange(profile.weightKg, RANGES.weightKg) || !isInRange(profile.heightCm, RANGES.heightCm)) return 0;
  const m = profile.heightCm! / 100;
  return +(profile.weightKg! / (m * m)).toFixed(1);
}

// ---- Plausible ranges for number answers ----
// A number only counts as answered when it's inside its range (age 900 is a typo, not an answer)
export interface NumberRange {
  min: number;
  max: number;
  unit: string;
  /** Only whole numbers count (age). */
  whole?: boolean;
}

export const RANGES = {
  // The checks are made for adults; the server uses the same range
  age: { min: 18, max: 120, unit: 'years', whole: true },
  weightKg: { min: 20, max: 350, unit: 'kg' },
  heightCm: { min: 100, max: 250, unit: 'cm' },
} satisfies Record<string, NumberRange>;

// Checks that a number is answered and plausible
export function isInRange(value: number | null | undefined, range: NumberRange): boolean {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= range.min &&
    value <= range.max &&
    (!range.whole || Number.isInteger(value))
  );
}
