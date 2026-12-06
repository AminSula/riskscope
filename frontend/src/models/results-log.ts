import type { AssessmentForm } from './assessment';
import type { UserProfile } from './user-profile';

export interface ResultEntry {
  id?: number;
  total: number;
  tierKey: string;
  tierLabel: string;
  at: string;
  answers?: AssessmentForm | null;
  profile?: UserProfile | null;
  failed?: boolean;
}

export interface HistoryEntry extends ResultEntry {
  id: number;
  key: string;
}

export interface DiseaseLog {
  latest: ResultEntry | null;
  history: ResultEntry[];
}

export type ResultsLog = Record<string, DiseaseLog>;

export const MAX_HISTORY_PER_DISEASE = 10;
