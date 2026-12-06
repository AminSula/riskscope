import type { ReactNode } from 'react';
import type { UserProfile } from './user-profile';
import type { ProfileFieldKey } from './profile-field';
import type { QuestionDef } from './question';
import type { NumberRange } from './user-profile';

export type GaugeTier = 'low' | 'moderate' | 'high';

export interface TierDef {
  key: string;
  /** Inclusive upper bound for this tier. The last tier in the list is the catch-all (its max is ignored). */
  max: number;
  label: string;
  gaugeTier: GaugeTier;
}

/** An assessment-local number question (e.g. waist measurement). */
export interface NumberFieldDef {
  field: string;
  prompt: string;
  helper?: string;
  icon?: string;
  placeholder: string;
  range: NumberRange;
}

/** A form is just a flat record of answers: '' / null means "not answered yet". */
export type AssessmentForm = Record<string, string | number | null>;

/** Everything the advice section needs to render the right text for the current result. */
export interface AdviceProps<TForm extends AssessmentForm> {
  total: number;
  tierKey: string;
  form: TForm;
  profile: UserProfile;
  /** Shows a "Detailed advice" toggle with the given content (resets whenever you recalculate). */
  details: (content: ReactNode) => ReactNode;
}

export interface AssessmentConfig<TForm extends AssessmentForm> {
  /** Storage key / results-log key, e.g. 'diabetes'. Also the URL segment: /assessments/diabetes */
  key: string;
  name: string;
  /** Emoji + short text shown on the home page card. */
  emoji: string;
  description: string;
  colorVar: string;
  /** Heading + intro paragraph on the assessment page. */
  heading: string;
  intro: string;
  resultTitle: string;

  defaultForm: TForm;
  questions: QuestionDef[];
  /** Which shared profile fields this assessment also needs answered. */
  profileFields: ProfileFieldKey[];
  numberFields?: NumberFieldDef[];
  maxScore: number;
  computeTotal: (form: TForm, profile: UserProfile) => number;
  tiers: TierDef[];

  // Angular: each disease had its own .html template with the result text in an ngSwitch.
  // In React a component is just a function, so the config simply carries the component
  // that renders the advice — no separate template file needed.
  Advice: (props: AdviceProps<TForm>) => ReactNode;
  /** Optional small print under the advice. */
  footnote?: string;
}
