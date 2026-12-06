import { ALL_PROFILE_FIELDS } from '../models/profile-field';
import { ProfileQuestions } from '../components/ProfileQuestions';
import { PageHeader } from '../components/PageHeader';

export function ProfilePage() {
  return (
    <>
      <PageHeader title="Your Profile" />
      <div className="assessment">
        <h3>Your profile</h3>
        <p>
          These are shared across every assessment, so you only answer them once. Update them here any time — an assessment will pick up
          the new values automatically.
        </p>
        <ProfileQuestions fields={ALL_PROFILE_FIELDS} />
      </div>
    </>
  );
}
