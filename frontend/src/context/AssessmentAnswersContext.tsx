import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AssessmentForm } from '../models/assessment';
import { apiFetch, saveInOrder } from '../api/client';
import { useAutoSave } from '../hooks/useAutoSave';
import { Loading } from '../components/Loading';

export interface SavedAnswers {
  answers: AssessmentForm;
  calculated: boolean;
}

export type AnswersByAssessment = Record<string, SavedAnswers>;

interface AssessmentAnswersContextValue {
  answers: AnswersByAssessment;
  update: (key: string, change: (prev: SavedAnswers | undefined) => SavedAnswers) => void;
}

const AssessmentAnswersContext = createContext<AssessmentAnswersContextValue | null>(null);

export function AssessmentAnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<AnswersByAssessment | null>(null);
  const [error, setError] = useState<string>();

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

  const update = useCallback(
    (key: string, change: (prev: SavedAnswers | undefined) => SavedAnswers) =>
      setAnswers((all) => (all ? { ...all, [key]: change(all[key]) } : all)),
    [],
  );

  const value = useMemo(() => (answers ? { answers, update } : null), [answers, update]);
  if (!value) return <Loading error={error} />;
  return <AssessmentAnswersContext.Provider value={value}>{children}</AssessmentAnswersContext.Provider>;
}

export function useAssessmentAnswers(): AssessmentAnswersContextValue {
  const ctx = useContext(AssessmentAnswersContext);
  if (!ctx) throw new Error('useAssessmentAnswers must be used inside <AssessmentAnswersProvider>');
  return ctx;
}
