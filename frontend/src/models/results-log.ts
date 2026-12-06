import type { AssessmentForm } from './assessment';
import type { UserProfile } from './user-profile';

/** One saved result. `id` comes from the server (missing for a moment right after "See my result"). */
export interface ResultEntry {
  id?: number;
  total: number;
  tierKey: string;
  tierLabel: string;
  at: string; // ISO timestamp
  /** The answers the score was based on (missing on results saved before snapshots existed). */
  answers?: AssessmentForm | null;
  /** The profile the score was based on (missing on older results). */
  profile?: UserProfile | null;
  /** True when the server refused to save it; the result page then offers to try again. */
  failed?: boolean;
}

/** A result on the history page: the same, plus which check it belongs to. */
export interface HistoryEntry extends ResultEntry {
  id: number;
  key: string;
}

export interface DiseaseLog {
  /** Most recent result — drives the home page badge. */
  latest: ResultEntry | null;
  /** Short history of past calculations, most recent first. */
  history: ResultEntry[];
}

export type ResultsLog = Record<string, DiseaseLog>;

export const MAX_HISTORY_PER_DISEASE = 10;
