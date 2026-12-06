import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { Account, User } from '../models/user';
import { loadJSON, saveJSON } from '../lib/storage';
import { usePersistentState } from '../hooks/usePersistentState';

const USER_KEY = 'currentUser';
const ACCOUNTS_KEY = 'accounts';

interface AuthContextValue {
  user: User | null;
  /** Returns an error message on failure, or null on success. */
  signIn: (username: string, password: string) => string | null;
  /** Returns an error message on failure, or null on success (auto logs in). */
  createAccount: (username: string, password: string) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Demo-only auth. Accounts are stored in the browser's localStorage with plain-text
 * passwords — same as the Angular app, not suitable for production.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // Angular: `readonly user = signal<User | null>(this.loadUser())` + manual setItem/removeItem.
  // usePersistentState saves on every change, so logout is just setUser(null).
  const [user, setUser] = usePersistentState<User | null>(USER_KEY, null);

  const signIn = useCallback(
    (rawUsername: string, password: string) => {
      // FIX vs Angular: usernames weren't trimmed, so "amin " and "amin" were different accounts.
      const username = rawUsername.trim();
      if (!username || !password) return 'Enter username and password.';
      const accounts = loadJSON<Record<string, Account>>(ACCOUNTS_KEY, {});
      const account = accounts[username];
      if (!account || account.password !== password) return 'Invalid username or password.';
      setUser({ username });
      return null;
    },
    [setUser],
  );

  const createAccount = useCallback(
    (rawUsername: string, password: string) => {
      const username = rawUsername.trim();
      if (!username || !password) return 'Enter username and password to create an account.';
      const accounts = loadJSON<Record<string, Account>>(ACCOUNTS_KEY, {});
      if (accounts[username]) return 'Username already exists.';
      saveJSON(ACCOUNTS_KEY, { ...accounts, [username]: { username, password } });
      setUser({ username });
      return null;
    },
    [setUser],
  );

  const logout = useCallback(() => setUser(null), [setUser]);

  const value = useMemo(() => ({ user, signIn, createAccount, logout }), [user, signIn, createAccount, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
