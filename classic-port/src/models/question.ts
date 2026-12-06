export interface QuestionOption {
  value: string;
  label: string;
  points: number;
}

// Angular: the Angular QuestionDef also had a hard-coded `number`, but it was never used —
// numbers are worked out from the visible position — so it's dropped here.
export interface QuestionDef {
  field: string;
  prompt: string;
  helper?: string;
  /** Name of an icon in the shared icon registry (see Icon.tsx). */
  icon?: string;
  options: QuestionOption[];
}
