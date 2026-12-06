import type { ComponentType } from 'react';
import type { ReactNode } from 'react';
import type { UserProfile, NumberRange } from './user-profile';
import type { ProfileFieldKey } from './profile-field';
import type { AnswerRule, QuestionDef } from './question';

export type GaugeTier = 'low' | 'moderate' | 'high';

export interface TierDef {
  key: string;
  /** Inclusive upper bound for this tier. The last tier in the list is the catch-all (its max is ignored). */
  max: number;
  gaugeTier: GaugeTier;
}

export type Measure = 'length' | 'weight';

export interface NumberFieldDef {
  field: string;
  icon?: string;
  range: NumberRange;
  measure?: Measure;
  example?: number;
  showIf?: AnswerRule<boolean>;
}

export type AssessmentForm = Record<string, string | number | null>;

export interface AdviceProps<TForm extends AssessmentForm> {
  total: number;
  tierKey: string;
  form: TForm;
  profile: UserProfile;
  details: (content: ReactNode) => ReactNode;
  callout: (content: ReactNode) => ReactNode;
}

export interface AssessmentConfig<TForm extends AssessmentForm> {
  key: string;
  icon: string;

  defaultForm: TForm;
  questions: QuestionDef[];
  profileFields: ProfileFieldKey[];
  numberFields?: NumberFieldDef[];
  maxScore: number;
  computeTotal: (form: TForm, profile: UserProfile) => number;
  tiers: TierDef[];

  Advice: ComponentType<AdviceProps<TForm>>;
  tips?: (form: TForm, profile: UserProfile) => string[];
  recheckDays?: number;
  hasFootnote?: boolean;
}
