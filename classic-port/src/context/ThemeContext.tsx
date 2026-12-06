import { createContext, useCallback, useContext, useLayoutEffect, useMemo, type ReactNode } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

export type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
}

// Angular: `@Injectable({ providedIn: 'root' }) ThemeService`.
// React has no dependency injection. The equivalent is a Context: a <ThemeProvider> near the
// top of the tree holds the state, and any component below reads it with useTheme().
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [stored, setTheme] = usePersistentState<Theme>('theme', 'dark');
  const theme: Theme = stored === 'light' ? 'light' : 'dark';

  // Angular: the effect() in ThemeService's constructor.
  // useLayoutEffect runs before the browser paints, so there's no flash of the wrong theme.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-dark');
    root.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
  }, [theme]);

  // useCallback/useMemo keep the same function/object between renders, so components that
  // use the context don't re-render just because the provider re-rendered.
  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [setTheme]);
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Angular: `constructor(public themeSvc: ThemeService)` → in React you call a hook instead.
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
