import { RANGES, isInRange, type UserProfile } from './user-profile';

export type ProfileFieldKey = 'age' | 'gender' | 'weight-height' | 'smoking';

export const ALL_PROFILE_FIELDS: ProfileFieldKey[] = ['age', 'gender', 'weight-height', 'smoking'];

export function isProfileFieldAnswered(profile: UserProfile, key: ProfileFieldKey): boolean {
  switch (key) {
    case 'age':
      return isInRange(profile.age, RANGES.age);
    case 'gender':
      return profile.gender !== '';
    case 'weight-height':
      return isInRange(profile.weightKg, RANGES.weightKg) && isInRange(profile.heightCm, RANGES.heightCm);
    case 'smoking':
      return profile.smokingStatus !== '';
  }
}

/** The profile fields from `fields` that still need an answer. */
export function unansweredProfileFields(profile: UserProfile, fields: ProfileFieldKey[]): ProfileFieldKey[] {
  return fields.filter((f) => !isProfileFieldAnswered(profile, f));
}

/** Prompt + icon for each shared profile question — one place instead of being repeated in two templates. */
export const PROFILE_FIELD_META: Record<ProfileFieldKey, { prompt: string; icon: string }> = {
  age: { prompt: 'What is your age?', icon: 'calendar' },
  gender: { prompt: 'Your gender', icon: 'person' },
  'weight-height': { prompt: 'Your weight and height', icon: 'scale' },
  smoking: { prompt: 'Do you smoke?', icon: 'cigarette' },
};

export const GENDER_OPTIONS: { value: UserProfile['gender']; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];

export const SMOKING_OPTIONS: { value: UserProfile['smokingStatus']; label: string }[] = [
  { value: 'never', label: 'Never smoked' },
  { value: 'quit-long', label: 'Quit more than 12 months ago' },
  { value: 'quit-recent', label: 'Quit within the last 12 months' },
  { value: 'current', label: 'Currently smoke' },
];
