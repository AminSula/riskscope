import type { NumberFieldDef } from './assessment';
import type { QuestionDef } from './question';
import type { ProfileFieldKey } from './profile-field';

/** One page of the wizard. `id` is the answer field (or profile:<field>), `number` its visible position. */
export type WizardStep =
  | { kind: 'profile'; id: string; number: number; profileField: ProfileFieldKey; icon: string }
  | { kind: 'tile'; id: string; number: number; question: QuestionDef }
  | { kind: 'number'; id: string; number: number; numberField: NumberFieldDef };
