import type { AssessmentForm } from './assessment';
import type { UserProfile } from './user-profile';

/** One answer tile. Its text comes from the translations: assess.<check>.questions.<field>.options.<value> */
export interface QuestionOption {
  value: string;
  points: number;
}

/** Decides something from the answers so far (used by conditional questions). */
export type AnswerRule<T> = (form: AssessmentForm, profile: UserProfile) => T;

/**
 * A multiple-choice question. Texts are looked up by `field`:
 * assess.<check>.questions.<field>.prompt / .helper / .options.<value>
 */
export interface QuestionDef {
  field: string;
  /** Name of an icon in the shared icon registry (see Icon.tsx). */
  icon?: string;
  options: QuestionOption[];
  /** Conditional question: only asked (and scored) when this returns true. */
  showIf?: AnswerRule<boolean>;
  /** Picks a prompt variant, e.g. 'female' shows prompt_female instead of prompt. */
  context?: AnswerRule<string | undefined>;
  /**
   * Marks an answer that doesn't change over time (e.g. family history). It is saved on the profile
   * under this key and not asked again on rechecks.
   */
  fact?: string;
}
