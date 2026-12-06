export interface ResultEntry {
  total: number;
  tierKey: string;
  tierLabel: string;
  at: string; // ISO timestamp
}

export interface DiseaseLog {
  /** Most recent result — drives the home page badge. */
  latest: ResultEntry | null;
  /** Short history of past calculations, most recent first. */
  history: ResultEntry[];
}

export type ResultsLog = Record<string, DiseaseLog>;

export const MAX_HISTORY_PER_DISEASE = 10;
