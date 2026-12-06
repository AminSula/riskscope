import type { QuestionOption } from './question';
import type { NumberRange } from './user-profile';
import type { ProfileFieldKey } from './profile-field';

// Angular: the Angular version used a `kind` string plus optional fields. Here it's a
// "discriminated union" — TypeScript knows exactly which fields exist for each kind,
// so a `switch (step.kind)` needs no `?? ''` fallbacks.
export type WizardStep =
  | { kind: 'profile'; profileField: ProfileFieldKey; number: number; prompt: string; icon: string }
  | { kind: 'tile'; field: string; number: number; prompt: string; helper?: string; icon?: string; options: QuestionOption[] }
  | {
      kind: 'number';
      field: string;
      number: number;
      prompt: string;
      helper?: string;
      icon?: string;
      placeholder: string;
      range: NumberRange;
    };
