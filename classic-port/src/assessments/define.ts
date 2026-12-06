import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import type { QuestionDef } from '../models/question';

/**
 * Lets each assessment be written with its own precise form type (ColdForm, DiabetesForm, ...),
 * then stored in one list alongside the others. Angular got away with `AssessmentEngine<any>`;
 * this keeps the strict typing inside each file.
 */
export function defineAssessment<TForm extends AssessmentForm>(config: AssessmentConfig<TForm>): AssessmentConfig<AssessmentForm> {
  return config as unknown as AssessmentConfig<AssessmentForm>;
}

/**
 * Sum of the points of every selected option tile.
 * FIX vs Angular: each computeTotal repeated the tile point values by hand (`f.bp === 'yes' ? 3 : 0`),
 * so the "3 pts" shown on a tile and the points actually scored could silently drift apart.
 * Now the question list is the single source of truth.
 */
export function sumTilePoints(questions: QuestionDef[], form: AssessmentForm): number {
  return questions.reduce((sum, q) => sum + (q.options.find((o) => o.value === form[q.field])?.points ?? 0), 0);
}
