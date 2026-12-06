import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { MAX_HISTORY_PER_DISEASE, type ResultEntry, type ResultsLog } from '../models/results-log';
import { userKey } from '../lib/storage';
import { usePersistentState } from '../hooks/usePersistentState';

type NewEntry = Omit<ResultEntry, 'at'>;

interface ResultsLogContextValue {
  log: ResultsLog;
  /** Records a fresh calculation. Only call this when the user actually triggers "Calculate". */
  record: (diseaseKey: string, entry: NewEntry) => void;
  /** Keeps the "latest" entry in sync with live edits after a calculation, without growing history. */
  updateLatest: (diseaseKey: string, entry: NewEntry) => void;
}

const ResultsLogContext = createContext<ResultsLogContextValue | null>(null);

export function ResultsLogProvider({ username, children }: { username: string; children: ReactNode }) {
  const [log, setLog] = usePersistentState<ResultsLog>(userKey(username, 'resultsLog'), {});

  const record = useCallback(
    (diseaseKey: string, entry: NewEntry) => {
      const full: ResultEntry = { ...entry, at: new Date().toISOString() };
      setLog((prev) => {
        const history = [full, ...(prev[diseaseKey]?.history ?? [])].slice(0, MAX_HISTORY_PER_DISEASE);
        return { ...prev, [diseaseKey]: { latest: full, history } };
      });
    },
    [setLog],
  );

  const updateLatest = useCallback(
    (diseaseKey: string, entry: NewEntry) => {
      setLog((prev) => {
        const existing = prev[diseaseKey];
        if (!existing?.latest) return prev;
        const { latest } = existing;
        // Returning the *same* object tells React "nothing changed" → no re-render, no save.
        // This matters because a useEffect calls this on every render of an assessment page.
        if (latest.total === entry.total && latest.tierKey === entry.tierKey && latest.tierLabel === entry.tierLabel) {
          return prev;
        }
        // FIX vs Angular: the history row for this calculation is updated too, so the
        // newest history entry always matches the badge on the home page.
        const updated: ResultEntry = { ...entry, at: latest.at };
        const history = existing.history.map((h) => (h.at === latest.at ? updated : h));
        return { ...prev, [diseaseKey]: { latest: updated, history } };
      });
    },
    [setLog],
  );

  const value = useMemo(() => ({ log, record, updateLatest }), [log, record, updateLatest]);
  return <ResultsLogContext.Provider value={value}>{children}</ResultsLogContext.Provider>;
}

export function useResultsLog(): ResultsLogContextValue {
  const ctx = useContext(ResultsLogContext);
  if (!ctx) throw new Error('useResultsLog must be used inside <ResultsLogProvider>');
  return ctx;
}
