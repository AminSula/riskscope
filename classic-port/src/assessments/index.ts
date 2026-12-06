import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { diabetes } from './diabetes';
import { cold } from './cold';
import { heart } from './heart';
import { hypertension } from './hypertension';

/** Every assessment, in the order shown in the sidebar and on the home page. Add a new one here. */
export const ASSESSMENTS: AssessmentConfig<AssessmentForm>[] = [diabetes, cold, heart, hypertension];

export const ASSESSMENTS_BY_KEY: Record<string, AssessmentConfig<AssessmentForm>> = Object.fromEntries(
  ASSESSMENTS.map((a) => [a.key, a]),
);
