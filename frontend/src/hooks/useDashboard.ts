import { ASSESSMENTS } from '../assessments';
import { useResultsLog } from '../context/ResultsLogContext';
import { usePreferences } from '../context/PreferencesContext';
import { useSavedResults } from './useSavedResults';
import { useDueChecks } from './useDueChecks';
import { dueSoon, focusCheck, type TakenCheck } from '../utils/dashboard';

// Everything the home dashboard shows about the checks, worked out in one place
export function useDashboard() {
  const results = useSavedResults();
  const { log } = useResultsLog();
  const { reminders } = usePreferences();
  const due = useDueChecks();

  // Checks with a current result, in the usual order
  const taken: TakenCheck[] = ASSESSMENTS.flatMap((config) => {
    const result = results[config.key]?.result;
    return result ? [{ config, total: result.total, tier: result.tier.gaugeTier }] : [];
  });
  const untaken = ASSESSMENTS.filter((a) => !results[a.key]?.result);
  // Only checks with a result can come up for a re-check
  const soon = reminders
    ? dueSoon(
        taken.map((c) => c.config),
        log,
      )
    : [];

  return { taken, untaken, due, soon, reminders, focus: focusCheck(due, taken, untaken, log) };
}
