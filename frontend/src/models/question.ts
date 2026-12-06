import type { AssessmentForm } from './assessment';
import type { UserProfile } from './user-profile';

export interface QuestionOption {
  value: string;
  points: number;
}

export type AnswerRule<T> = (form: AssessmentForm, profile: UserProfile) => T;

export interface QuestionDef {
  field: string;
  icon?: string;
  options: QuestionOption[];
  showIf?: AnswerRule<boolean>;
  context?: AnswerRule<string | undefined>;
  /** An answer that doesn't change (e.g. family history): saved on the profile under this key */
  fact?: string;
}
