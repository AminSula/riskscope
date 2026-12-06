import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MAX_HISTORY_PER_DISEASE, type ResultEntry, type ResultsLog } from '../models/results-log';
import { apiFetch, saveInOrder } from '../api/client';
import { Loading } from '../components/Loading';

type NewEntry = Omit<ResultEntry, 'at' | 'id' | 'failed'>;

interface ResultsLogContextValue {
  log: ResultsLog;
  /** Saves a fresh result. Only when the user presses "See my result"; saved results never change. */
  record: (key: string, entry: NewEntry) => void;
  /** Sends a check's newest result again after the server refused it. */
  retry: (key: string) => void;
  /** Loads the log again (after results were deleted). */
  reload: () => Promise<void>;
}

const ResultsLogContext = createContext<ResultsLogContextValue | null>(null);

// The latest result and short history of every check
export function ResultsLogProvider({ children }: { children: ReactNode }) {
  const [log, setLog] = useState<ResultsLog | null>(null); // null = still loading
  const [error, setError] = useState<string>();

  // record() reads the log from this ref, which is always up to date
  const logRef = useRef<ResultsLog>({});
  // Stores a new log in the ref and in state
  const commit = useCallback((next: ResultsLog) => {
    logRef.current = next;
    setLog(next);
  }, []);

  // Fetches the log from the server
  const reload = useCallback(() => apiFetch<ResultsLog>('/results').then(commit), [commit]);

  // Loads the log once
  useEffect(() => {
    let cancelled = false;
    apiFetch<ResultsLog>('/results')
      .then((loaded) => !cancelled && commit(loaded))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [commit]);

  // Sends one result to the server, then adds its id, or marks it as failed so the page can offer a retry
  const send = useCallback(
    (key: string, local: ResultEntry) => {
      const { total, tierKey, tierLabel, answers, profile } = local;
      saveInOrder<ResultEntry>(`/results/${key}`, 'POST', { total, tierKey, tierLabel, answers, profile }).then(
        (saved) => {
          const current = logRef.current[key];
          if (!current) return;
          // This result with the server's id, or marked as not saved
          const done = (e: ResultEntry | null) =>
            e && e.at === local.at ? (saved ? { ...e, id: saved.id, failed: false } : { ...e, failed: true }) : e;
          commit({
            ...logRef.current,
            [key]: { latest: done(current.latest), history: current.history.map((e) => done(e)!) },
          });
        },
      );
    },
    [commit],
  );

  // Adds a result now and saves it in the background
  const record = useCallback(
    (key: string, entry: NewEntry) => {
      const prev = logRef.current;
      const local: ResultEntry = { ...entry, at: new Date().toISOString() };
      const history = [local, ...(prev[key]?.history ?? [])].slice(0, MAX_HISTORY_PER_DISEASE);
      commit({ ...prev, [key]: { latest: local, history } });
      send(key, local);
    },
    [commit, send],
  );

  // Tries the newest result of a check again, if the server refused it the first time
  const retry = useCallback(
    (key: string) => {
      const latest = logRef.current[key]?.latest;
      if (!latest?.failed) return;
      // Clears the "not saved" mark while it is sent again
      const pending = (e: ResultEntry | null) => (e && e.at === latest.at ? { ...e, failed: false } : e);
      const current = logRef.current[key];
      commit({
        ...logRef.current,
        [key]: { latest: pending(current.latest), history: current.history.map((e) => pending(e)!) },
      });
      send(key, latest);
    },
    [commit, send],
  );

  // The same object until something changes, so readers only re-render when needed
  const value = useMemo(() => (log ? { log, record, retry, reload } : null), [log, record, retry, reload]);
  if (!value) return <Loading error={error} />;
  return <ResultsLogContext.Provider value={value}>{children}</ResultsLogContext.Provider>;
}

// Reads the results log
export function useResultsLog(): ResultsLogContextValue {
  const ctx = useContext(ResultsLogContext);
  if (!ctx) throw new Error('useResultsLog must be used inside <ResultsLogProvider>');
  return ctx;
}
