import { useResultsLog } from '../context/ResultsLogContext';
import { ASSESSMENTS } from '../assessments';
import { savedResult } from '../utils/assessment';

// The saved result of every check (null if not taken yet) and when it was saved, straight from the history
export function useSavedResults() {
  const { log } = useResultsLog();
  return Object.fromEntries(
    // One entry per check: its saved result and its newest history entry
    ASSESSMENTS.map((a) => {
      const latest = log[a.key]?.latest ?? null;
      return [a.key, { result: savedResult(a, latest), latest }];
    }),
  );
}
