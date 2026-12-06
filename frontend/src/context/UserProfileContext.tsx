import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { bmiOf, defaultProfile, type UserProfile } from '../models/user-profile';
import { apiFetch, saveInOrder } from '../api/client';
import { useAutoSave } from '../hooks/useAutoSave';
import { Loading } from '../components/Loading';

interface UserProfileContextValue {
  profile: UserProfile;
  bmi: number;
  update: <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => void;
  /** Saves one lasting answer; '' forgets it so the question is asked again. */
  setFact: (key: string, value: string) => void;
  /** Swaps in a whole new profile at once (the Profile page's Save). */
  replace: (next: UserProfile) => void;
}

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

// The answers every check shares (age, gender, weight/height, smoking), loaded from and saved to the server
export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null); // null = still loading
  const [error, setError] = useState<string>();

  // Loads the profile once
  useEffect(() => {
    let cancelled = false;
    apiFetch<UserProfile>('/profile')
      .then((p) => !cancelled && setProfile({ ...defaultProfile, ...p, facts: p.facts ?? {} }))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  // Saves the profile half a second after the last change
  useAutoSave(profile, (p) => saveInOrder('/profile', 'PUT', p));

  // Changes one profile field
  const update = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) =>
      setProfile((p) => (p ? { ...p, [field]: value } : p)),
    [],
  );

  // Changes one lasting answer (an empty value removes it)
  const setFact = useCallback(
    (key: string, value: string) =>
      setProfile((p) => {
        if (!p) return p;
        const facts = { ...p.facts };
        if (value) facts[key] = value;
        else delete facts[key];
        return { ...p, facts };
      }),
    [],
  );

  // Replaces the whole profile (it is then auto-saved like any change)
  const replace = useCallback((next: UserProfile) => setProfile(next), []);

  // The same object until something changes, so readers only re-render when needed
  const value = useMemo(
    () => (profile ? { profile, bmi: bmiOf(profile), update, setFact, replace } : null),
    [profile, update, setFact, replace],
  );
  if (!value) return <Loading error={error} />;
  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

// Reads the shared profile
export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used inside <UserProfileProvider>');
  return ctx;
}

interface DraftProfileProviderProps {
  draft: UserProfile;
  onChange: Dispatch<SetStateAction<UserProfile>>;
  children: ReactNode;
}

// Lets the inputs inside edit a draft copy of the profile; nothing reaches the server until the page saves the draft
export function DraftProfileProvider({ draft, onChange, children }: DraftProfileProviderProps) {
  // Changes one field of the draft
  const update = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => onChange((p) => ({ ...p, [field]: value })),
    [onChange],
  );
  // Changes one lasting answer of the draft (an empty value removes it)
  const setFact = useCallback(
    (key: string, value: string) =>
      onChange((p) => {
        const facts = { ...p.facts };
        if (value) facts[key] = value;
        else delete facts[key];
        return { ...p, facts };
      }),
    [onChange],
  );
  // Same shape as the real profile, so the inputs can't tell the difference
  const value = useMemo(
    () => ({ profile: draft, bmi: bmiOf(draft), update, setFact, replace: onChange }),
    [draft, update, setFact, onChange],
  );
  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}
