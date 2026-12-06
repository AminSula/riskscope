import { useTranslation } from 'react-i18next';
import { PROFILE_FIELD_ICON, isProfileFieldAnswered, type ProfileFieldKey } from '../../models/profile-field';
import { useUserProfile } from '../../context/UserProfileContext';
import { QuestionCard } from '../QuestionCard';
import { ProfileFieldInput } from '../ProfileFieldInput';

interface ProfileQuestionsProps {
  fields: ProfileFieldKey[];
  startNumber?: number;
  helper?: string;
}

export function ProfileQuestions({ fields, startNumber = 1, helper }: ProfileQuestionsProps) {
  const { t } = useTranslation();
  const { profile } = useUserProfile();
  return fields.map((field, i) => (
    <QuestionCard
      key={field}
      number={startNumber + i}
      prompt={t(`profile.fields.${field}.prompt`)}
      icon={PROFILE_FIELD_ICON[field]}
      helper={helper}
      answered={isProfileFieldAnswered(profile, field)}
    >
      <ProfileFieldInput field={field} />
    </QuestionCard>
  ));
}
