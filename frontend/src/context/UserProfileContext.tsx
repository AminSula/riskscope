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
  setFact: (key: string, value: string) => void;
  replace: (next: UserProfile) => void;
}

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    apiFetch<UserProfile>('/profile')
      .then((p) => !cancelled && setProfile({ ...defaultProfile, ...p, facts: p.facts ?? {} }))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  useAutoSave(profile, (p) => saveInOrder('/profile', 'PUT', p));

  const update = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) =>
      setProfile((p) => (p ? { ...p, [field]: value } : p)),
    [],
  );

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

  const replace = useCallback((next: UserProfile) => setProfile(next), []);

  const value = useMemo(
    () => (profile ? { profile, bmi: bmiOf(profile), update, setFact, replace } : null),
    [profile, update, setFact, replace],
  );
  if (!value) return <Loading error={error} />;
  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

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

// Inputs edit a draft copy; nothing reaches the server until the page saves it
export function DraftProfileProvider({ draft, onChange, children }: DraftProfileProviderProps) {
  const update = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => onChange((p) => ({ ...p, [field]: value })),
    [onChange],
  );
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
  const value = useMemo(
    () => ({ profile: draft, bmi: bmiOf(draft), update, setFact, replace: onChange }),
    [draft, update, setFact, onChange],
  );
  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}
