import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AssessmentForm } from '../models/assessment';
import { apiFetch, saveInOrder } from '../api/client';
import { useAutoSave } from '../hooks/useAutoSave';
import { Loading } from '../components/Loading';

/** One check's saved answers, as the backend stores them. */
export interface SavedAnswers {
  answers: AssessmentForm;
  /** True once "See my result" was pressed, so the result shows instead of the questions. */
  calculated: boolean;
}

/** Every check's answers by key. Checks not started yet are missing. */
export type AnswersByAssessment = Record<string, SavedAnswers>;

interface AssessmentAnswersContextValue {
  answers: AnswersByAssessment;
  /** Changes one check's answers, from the previous value. */
  update: (key: string, change: (prev: SavedAnswers | undefined) => SavedAnswers) => void;
}

const AssessmentAnswersContext = createContext<AssessmentAnswersContextValue | null>(null);

// The answers of all checks, loaded once and saved per check when they change
export function AssessmentAnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<AnswersByAssessment | null>(null); // null = still loading
  const [error, setError] = useState<string>();

  // Loads all answers once
  useEffect(() => {
    let cancelled = false;
    apiFetch<AnswersByAssessment>('/answers')
      .then((loaded) => !cancelled && setAnswers(loaded))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  // Saves only the checks that changed (an unchanged one is still the same object)
  useAutoSave(answers, (next, previous) => {
    for (const [key, saved] of Object.entries(next)) {
      if (saved !== previous[key]) saveInOrder(`/answers/${key}`, 'PUT', saved);
    }
  });

  // Changes one check's answers
  const update = useCallback(
    (key: string, change: (prev: SavedAnswers | undefined) => SavedAnswers) =>
      setAnswers((all) => (all ? { ...all, [key]: change(all[key]) } : all)),
    [],
  );

  // The same object until something changes, so readers only re-render when needed
  const value = useMemo(() => (answers ? { answers, update } : null), [answers, update]);
  if (!value) return <Loading error={error} />;
  return <AssessmentAnswersContext.Provider value={value}>{children}</AssessmentAnswersContext.Provider>;
}

// Reads and changes the saved answers
export function useAssessmentAnswers(): AssessmentAnswersContextValue {
  const ctx = useContext(AssessmentAnswersContext);
  if (!ctx) throw new Error('useAssessmentAnswers must be used inside <AssessmentAnswersProvider>');
  return ctx;
}
