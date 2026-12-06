import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';

/**
 * Lets each assessment be written with its own precise form type (ColdForm, DiabetesForm, ...),
 * then stored in one list alongside the others.
 */
export function defineAssessment<TForm extends AssessmentForm>(
  config: AssessmentConfig<TForm>,
): AssessmentConfig<AssessmentForm> {
  return config as unknown as AssessmentConfig<AssessmentForm>;
}

// Adds up the points of every picked answer (hidden conditional questions count 0)
export function sumTilePoints(questions: QuestionDef[], form: AssessmentForm, profile?: UserProfile): number {
  return questions.reduce((sum, q) => {
    if (q.showIf && profile && !q.showIf(form, profile)) return sum;
    return sum + (q.options.find((o) => o.value === form[q.field])?.points ?? 0);
  }, 0);
}

// Builds answer options with the given points, e.g. opts({ no: 0, yes: 2 })
export function opts(points: Record<string, number>) {
  return Object.entries(points).map(([value, p]) => ({ value, points: p }));
}
