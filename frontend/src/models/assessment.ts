import type { ComponentType } from 'react';
import type { ReactNode } from 'react';
import type { UserProfile, NumberRange } from './user-profile';
import type { ProfileFieldKey } from './profile-field';
import type { AnswerRule, QuestionDef } from './question';

export type GaugeTier = 'low' | 'moderate' | 'high';

/** One result band. Its label comes from the translations: assess.<check>.tiers.<key> */
export interface TierDef {
  key: string;
  /** Inclusive upper bound for this tier. The last tier in the list is the catch-all (its max is ignored). */
  max: number;
  gaugeTier: GaugeTier;
}

/** What a number measures, so it can be shown in metric or imperial units. */
export type Measure = 'length' | 'weight';

/** An assessment-local number question (e.g. waist measurement). Texts: assess.<check>.numbers.<field>.* */
export interface NumberFieldDef {
  field: string;
  icon?: string;
  /** Allowed values, always in metric (what's stored). */
  range: NumberRange;
  measure?: Measure;
  /** A typical value (metric), shown as the placeholder. */
  example?: number;
  showIf?: AnswerRule<boolean>;
}

/** A form is just a flat record of answers: '' / null means "not answered yet". */
export type AssessmentForm = Record<string, string | number | null>;

/** Everything the advice section needs to render the right text for the current result. */
export interface AdviceProps<TForm extends AssessmentForm> {
  total: number;
  tierKey: string;
  form: TForm;
  profile: UserProfile;
  /** Shows a "Detailed advice" toggle with the given content (always open when printing). */
  details: (content: ReactNode) => ReactNode;
  /** A highlighted note, for something important regardless of the score. */
  callout: (content: ReactNode) => ReactNode;
}

export interface AssessmentConfig<TForm extends AssessmentForm> {
  /** Storage key, results-log key, URL segment (/assessments/diabetes) and translation key (assess.diabetes). */
  key: string;
  /** Icon name from Icon.tsx, used in the sidebar, home list and page header. */
  icon: string;

  defaultForm: TForm;
  questions: QuestionDef[];
  /** Which shared profile fields this assessment also needs answered. */
  profileFields: ProfileFieldKey[];
  numberFields?: NumberFieldDef[];
  maxScore: number;
  computeTotal: (form: TForm, profile: UserProfile) => number;
  tiers: TierDef[];

  /** Renders the advice for the current result. */
  Advice: ComponentType<AdviceProps<TForm>>;
  /** Personal tips from the answers: translation keys under assess.<check>.tips. */
  tips?: (form: TForm, profile: UserProfile) => string[];
  /** Suggest re-taking the check this many days after the last result (reminders). */
  recheckDays?: number;
  /** Show the footnote text (assess.<check>.footnote) under the advice. */
  hasFootnote?: boolean;
}
