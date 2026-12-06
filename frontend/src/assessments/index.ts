import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { diabetes } from './diabetes';
import { cold } from './cold';
import { heart } from './heart';
import { hypertension } from './hypertension';
import { allergy } from './allergy';
import { migraine } from './migraine';
import { sleep } from './sleep';

/** Every assessment, in the order shown in the sidebar and on the home page. Add a new one here. */
export const ASSESSMENTS: AssessmentConfig<AssessmentForm>[] = [
  diabetes,
  heart,
  hypertension,
  sleep,
  migraine,
  allergy,
  cold,
];

/** The same list, looked up by key ('diabetes' → its config). */
export const ASSESSMENTS_BY_KEY: Record<string, AssessmentConfig<AssessmentForm>> = Object.fromEntries(
  ASSESSMENTS.map((a) => [a.key, a]),
);

/** How the Checks page groups the checks. Texts: checks.groups.<key>.title / .body */
export const CHECK_GROUPS: { key: string; checks: string[] }[] = [
  { key: 'longTerm', checks: ['diabetes', 'heart', 'hypertension'] },
  { key: 'everyday', checks: ['sleep', 'migraine', 'allergy', 'cold'] },
];
