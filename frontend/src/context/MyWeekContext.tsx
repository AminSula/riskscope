import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { usePersistentState } from '../hooks/usePersistentState';
import { weekKey } from '../utils/week';

/** Most tips you can pick for one week, so the list stays doable. */
export const MAX_WEEK_TIPS = 3;

interface WeekState {
  week: string;
  /** Tip ids picked for the week. */
  chosen: string[];
  /** Per tip: the days (0 = Monday) ticked as done. */
  done: Record<string, number[]>;
}

interface MyWeekValue {
  chosen: string[];
  done: Record<string, number[]>;
  /** Adds a tip to the week, or takes it off. */
  toggleTip: (id: string) => void;
  /** Ticks or unticks one day for a tip. */
  toggleDay: (id: string, day: number) => void;
  /** Three tips are picked already. */
  full: boolean;
}

const MyWeekContext = createContext<MyWeekValue | null>(null);

// "My week": the tips you picked and the days you did them. Kept on this device, per user.
// One shared copy, so Home and the Plan page always show the same ticks.
export function MyWeekProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const current = weekKey();
  const [stored, setStored] = usePersistentState<WeekState>(`plan-week:${user?.username ?? ''}`, {
    week: current,
    chosen: [],
    done: {},
  });
  // A new week keeps the picked tips but clears the ticks
  const state = stored.week === current ? stored : { week: current, chosen: stored.chosen, done: {} };

  // Adds a tip to the week, or takes it off
  const toggleTip = useCallback(
    (id: string) =>
      setStored((s) => {
        const base = s.week === current ? s : { week: current, chosen: s.chosen, done: {} };
        if (base.chosen.includes(id)) {
          const { [id]: _, ...done } = base.done;
          return { ...base, chosen: base.chosen.filter((c) => c !== id), done };
        }
        if (base.chosen.length >= MAX_WEEK_TIPS) return base;
        return { ...base, chosen: [...base.chosen, id] };
      }),
    [setStored, current],
  );

  // Ticks or unticks one day for a tip
  const toggleDay = useCallback(
    (id: string, day: number) =>
      setStored((s) => {
        const base = s.week === current ? s : { week: current, chosen: s.chosen, done: {} };
        const days = base.done[id] ?? [];
        const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
        return { ...base, done: { ...base.done, [id]: next } };
      }),
    [setStored, current],
  );

  // The same object until something changes, so readers only re-render when needed
  const value = useMemo(
    () => ({
      chosen: state.chosen,
      done: state.done,
      toggleTip,
      toggleDay,
      full: state.chosen.length >= MAX_WEEK_TIPS,
    }),
    [state.chosen, state.done, toggleTip, toggleDay],
  );
  return <MyWeekContext.Provider value={value}>{children}</MyWeekContext.Provider>;
}

// Reads and changes "My week"
export function useMyWeek(): MyWeekValue {
  const ctx = useContext(MyWeekContext);
  if (!ctx) throw new Error('useMyWeek must be used inside <MyWeekProvider>');
  return ctx;
}
