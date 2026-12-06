import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '../models/user';
import i18n from '../i18n';
import { ApiError, apiFetch, getToken, setToken, setUnauthorizedHandler } from '../api/client';
import { Loading } from '../components/Loading';

interface AuthContextValue {
  user: User | null;
  /** Resolves to an error message on failure, or null on success. */
  signIn: (username: string, password: string) => Promise<string | null>;
  /** Resolves to an error message on failure, or null on success (then signed in). */
  createAccount: (username: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Same limit as the server (BCrypt reads at most 72 bytes of a password). */
const MAX_PASSWORD_BYTES = 72;

interface AuthResponse {
  token: string;
  username: string;
}

// The server's error message, or a general one
function messageOf(e: unknown): string {
  return e instanceof ApiError ? e.message : i18n.t('errors.general');
}

// Holds the signed-in user. The server checks passwords and hands back a token
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // With a saved token we ask the server once whether it's still valid
  const [checking, setChecking] = useState(() => getToken() !== null);

  // Checks the saved token on startup
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    apiFetch<User>('/auth/me')
      .then((me) => !cancelled && setUser({ username: me.username }))
      .catch((e) => {
        // Expired or invalid: show the login page. Offline: keep the token and try again next time
        if (!cancelled && !(e instanceof ApiError && e.status === 0)) setToken(null);
      })
      .finally(() => !cancelled && setChecking(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // Forgets the token after the signed-in pages have unmounted, so their last save still goes out
  const previousUser = useRef(user);
  useEffect(() => {
    if (previousUser.current && !user) setToken(null);
    previousUser.current = user;
  }, [user]);

  // Signs out
  const logout = useCallback(() => setUser(null), []);

  // Any 401 from the server signs the user out
  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // Sends username and password to login or register, and keeps the token
  const authenticate = useCallback(async (path: string, rawUsername: string, password: string) => {
    const username = rawUsername.trim();
    if (!username || !password) return i18n.t('errors.enterBoth');
    // The server can only store passwords up to 72 bytes (letters like ë take 2)
    if (path === '/auth/register' && new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
      return i18n.t('errors.passwordLong');
    }
    try {
      const res = await apiFetch<AuthResponse>(path, { method: 'POST', body: { username, password } });
      setToken(res.token);
      setUser({ username: res.username });
      return null;
    } catch (e) {
      return messageOf(e);
    }
  }, []);

  // Checks the user and logs in
  const signIn = useCallback((u: string, p: string) => authenticate('/auth/login', u, p), [authenticate]);
  // Creates the account and logs in
  const createAccount = useCallback((u: string, p: string) => authenticate('/auth/register', u, p), [authenticate]);

  // The same object until something changes, so readers only re-render when needed
  const value = useMemo(() => ({ user, signIn, createAccount, logout }), [user, signIn, createAccount, logout]);
  if (checking) return <Loading />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Reads the signed-in user and the login actions
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
