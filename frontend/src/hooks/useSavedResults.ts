import { useResultsLog } from '../context/ResultsLogContext';
import { ASSESSMENTS } from '../assessments';
import { savedResult } from '../utils/assessment';

export function useSavedResults() {
  const { log } = useResultsLog();
  return Object.fromEntries(
    ASSESSMENTS.map((a) => {
      const latest = log[a.key]?.latest ?? null;
      return [a.key, { result: savedResult(a, latest), latest }];
    }),
  );
}
