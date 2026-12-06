import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '../models/user';
import i18n from '../i18n';
import { ApiError, apiFetch, getToken, setToken, setUnauthorizedHandler } from '../api/client';
import { Loading } from '../components/Loading';

interface AuthContextValue {
  user: User | null;
  signIn: (username: string, password: string) => Promise<string | null>;
  createAccount: (username: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const MAX_PASSWORD_BYTES = 72;

interface AuthResponse {
  token: string;
  username: string;
}

function messageOf(e: unknown): string {
  return e instanceof ApiError ? e.message : i18n.t('errors.general');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(() => getToken() !== null);

  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    apiFetch<User>('/auth/me')
      .then((me) => !cancelled && setUser({ username: me.username }))
      .catch((e) => {
        // Expired or invalid: sign out. Offline: keep the token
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

  const logout = useCallback(() => setUser(null), []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const authenticate = useCallback(async (path: string, rawUsername: string, password: string) => {
    const username = rawUsername.trim();
    if (!username || !password) return i18n.t('errors.enterBoth');
    // BCrypt stores at most 72 bytes (ë takes 2)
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

  const signIn = useCallback((u: string, p: string) => authenticate('/auth/login', u, p), [authenticate]);
  const createAccount = useCallback((u: string, p: string) => authenticate('/auth/register', u, p), [authenticate]);

  const value = useMemo(() => ({ user, signIn, createAccount, logout }), [user, signIn, createAccount, logout]);
  if (checking) return <Loading />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
