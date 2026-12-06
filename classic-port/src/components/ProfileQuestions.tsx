import { PROFILE_FIELD_META, isProfileFieldAnswered, type ProfileFieldKey } from '../models/profile-field';
import { useUserProfile } from '../context/UserProfileContext';
import { QuestionCard } from './QuestionCard';
import { ProfileFieldInput } from './ProfileFieldInput';

interface ProfileQuestionsProps {
  /** Exactly the fields to render, in order. */
  fields: ProfileFieldKey[];
  startNumber?: number;
  helper?: string;
}

/**
 * Question cards for shared profile fields.
 *
 * FIX vs Angular: the Angular component decided *live* which fields to hide (hideAnswered), so the
 * moment you typed the first digit of your age the card vanished from under your cursor. Now the
 * parent passes a fixed list (a snapshot taken when the page opens — see ScrollView), and this
 * component just renders it.
 */
export function ProfileQuestions({ fields, startNumber = 1, helper }: ProfileQuestionsProps) {
  const { profile } = useUserProfile();
  return fields.map((field, i) => (
    <QuestionCard
      key={field}
      number={startNumber + i}
      prompt={PROFILE_FIELD_META[field].prompt}
      icon={PROFILE_FIELD_META[field].icon}
      helper={helper}
      answered={isProfileFieldAnswered(profile, field)}
    >
      <ProfileFieldInput field={field} />
    </QuestionCard>
  ));
}
