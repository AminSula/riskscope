import { RANGES, isInRange, type UserProfile } from './user-profile';

export type ProfileFieldKey = 'age' | 'gender' | 'weight-height' | 'smoking';

export const ALL_PROFILE_FIELDS: ProfileFieldKey[] = ['age', 'gender', 'weight-height', 'smoking'];

// Checks if one shared profile question has a usable answer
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

// The profile fields from `fields` that still need an answer
export function unansweredProfileFields(profile: UserProfile, fields: ProfileFieldKey[]): ProfileFieldKey[] {
  return fields.filter((f) => !isProfileFieldAnswered(profile, f));
}

/** Icon for each shared profile question. Texts: profile.fields.<key>.prompt */
export const PROFILE_FIELD_ICON: Record<ProfileFieldKey, string> = {
  age: 'calendar',
  gender: 'person',
  'weight-height': 'scale',
  smoking: 'cigarette',
};

/** Answer values. Texts: profile.gender.<value> and profile.smoking.<value> */
export const GENDER_OPTIONS: UserProfile['gender'][] = ['female', 'male'];
export const SMOKING_OPTIONS: UserProfile['smokingStatus'][] = ['never', 'quit-long', 'quit-recent', 'current'];
