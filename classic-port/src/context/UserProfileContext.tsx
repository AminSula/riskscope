import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { bmiOf, defaultProfile, type UserProfile } from '../models/user-profile';
import { userKey } from '../lib/storage';
import { usePersistentState } from '../hooks/usePersistentState';

interface UserProfileContextValue {
  profile: UserProfile;
  /** Angular: `computed(() => ...)`. In React it's just a value calculated during render. */
  bmi: number;
  update: <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => void;
}

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

/**
 * Fields shared across assessments (age, gender, weight/height, smoking status).
 * Filled in once from any assessment; every other assessment reuses them.
 */
export function UserProfileProvider({ username, children }: { username: string; children: ReactNode }) {
  const [profile, setProfile] = usePersistentState<UserProfile>(userKey(username, 'userProfile'), defaultProfile, true);

  // Angular: `this.profile.update(p => ({ ...p, [field]: value }))` — the same immutable update,
  // passed to the state setter as a function so it always uses the latest state.
  const update = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => setProfile((p) => ({ ...p, [field]: value })),
    [setProfile],
  );

  const value = useMemo(() => ({ profile, bmi: bmiOf(profile), update }), [profile, update]);
  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used inside <UserProfileProvider>');
  return ctx;
}
