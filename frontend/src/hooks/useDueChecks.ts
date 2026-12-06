import { ASSESSMENTS } from '../assessments';
import { useResultsLog } from '../context/ResultsLogContext';
import { usePreferences } from '../context/PreferencesContext';
import { dueChecks } from '../utils/reminders';

// The checks due for a re-check (empty when reminders are turned off)
export function useDueChecks() {
  const { log } = useResultsLog();
  const { reminders } = usePreferences();
  return reminders ? dueChecks(ASSESSMENTS, log) : [];
}
