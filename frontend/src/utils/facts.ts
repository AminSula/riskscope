// Lasting answers ("facts"): questions whose answer doesn't change over time, like family history.
// They live on the profile (profile.facts) and are laid over each check's own answers.
import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';

type Config = AssessmentConfig<AssessmentForm>;

// The saved lasting answer for a question, if it is one of its options
export function factValue(q: QuestionDef, profile: UserProfile): string | undefined {
  if (!q.fact) return undefined;
  const value = profile.facts?.[q.fact];
  return q.options.some((o) => o.value === value) ? value : undefined;
}

// The questions of a check whose answer is already saved on the profile
export function knownFacts(config: Config, profile: UserProfile): QuestionDef[] {
  return config.questions.filter((q) => factValue(q, profile) !== undefined);
}

// The check's answers with the saved lasting answers laid on top
export function withFacts(config: Config, form: AssessmentForm, profile: UserProfile): AssessmentForm {
  const merged = { ...form };
  for (const q of config.questions) {
    const value = factValue(q, profile);
    if (value !== undefined) merged[q.field] = value;
  }
  return merged;
}

/** One lasting question with the check it belongs to (for the Profile page). */
export interface FactQuestion {
  check: string;
  question: QuestionDef;
}

// Every lasting question across the given checks, each fact key once
export function factQuestions(configs: Config[]): FactQuestion[] {
  const seen = new Set<string>();
  const list: FactQuestion[] = [];
  for (const config of configs) {
    for (const q of config.questions) {
      if (!q.fact || seen.has(q.fact)) continue;
      seen.add(q.fact);
      list.push({ check: config.key, question: q });
    }
  }
  return list;
}
