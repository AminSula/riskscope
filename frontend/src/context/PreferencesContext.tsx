import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import i18n, { LANG_KEY, type Language } from '../i18n';
import { usePersistentState } from '../hooks/usePersistentState';
import type { Units } from '../utils/units';

export type Theme = 'light' | 'dark';
export type ThemeChoice = Theme | 'system';
export type Point = { x: number; y: number };

interface PreferencesContextValue {
  theme: Theme;
  themeChoice: ThemeChoice;
  setTheme: (theme: ThemeChoice, from?: Point) => void;
  toggleTheme: (from?: Point) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  units: Units;
  setUnits: (units: Units) => void;
  reminders: boolean;
  setReminders: (on: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Runs a change with a cross-fade; with `from`, the new look grows out of that point
function withTransition(change: () => void, from?: Point) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduceMotion) return change();
  const root = document.documentElement;
  if (from) root.classList.add('vt-reveal');
  const transition = document.startViewTransition(() => flushSync(change));
  if (from) {
    const radius = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${from.x}px ${from.y}px)`, `circle(${radius}px at ${from.x}px ${from.y}px)`] },
          { duration: 560, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove('vt-reveal'));
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [storedTheme, setStoredTheme] = usePersistentState<ThemeChoice>('theme', 'system');
  const [language, setStoredLanguage] = usePersistentState<Language>(LANG_KEY, i18n.language as Language);
  const [units, setStoredUnits] = usePersistentState<Units>('units', 'metric');
  const [reminders, setReminders] = usePersistentState<boolean>('reminders', true);
  const themeChoice: ThemeChoice = storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : 'system';
  const [deviceTheme, setDeviceTheme] = useState<Theme>(systemTheme);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query) return;
    const onChange = () => setDeviceTheme(query.matches ? 'dark' : 'light');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  const theme: Theme = themeChoice === 'system' ? deviceTheme : themeChoice;

  // Puts the theme class on <html> before the page paints (no flash)
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    document.documentElement.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  const setTheme = useCallback(
    (next: ThemeChoice, from?: Point) => withTransition(() => setStoredTheme(next), from),
    [setStoredTheme],
  );
  const toggleTheme = useCallback(
    (from?: Point) => setTheme(theme === 'dark' ? 'light' : 'dark', from),
    [setTheme, theme],
  );

  const setLanguage = useCallback(
    (next: Language) =>
      withTransition(() => {
        i18n.changeLanguage(next);
        document.documentElement.lang = next;
        setStoredLanguage(next);
      }),
    [setStoredLanguage],
  );

  const setUnits = useCallback((next: Units) => withTransition(() => setStoredUnits(next)), [setStoredUnits]);

  const value = useMemo(
    () => ({
      theme,
      themeChoice,
      setTheme,
      toggleTheme,
      language,
      setLanguage,
      units,
      setUnits,
      reminders,
      setReminders,
    }),
    [theme, themeChoice, setTheme, toggleTheme, language, setLanguage, units, setUnits, reminders, setReminders],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside <PreferencesProvider>');
  return ctx;
}
