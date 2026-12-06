// Week helpers for "My week" on the plan page

// The ISO week a date is in, e.g. "2026-W48" (weeks start on Monday)
export function weekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7; // Sunday counts as day 7
  d.setUTCDate(d.getUTCDate() + 4 - day); // the Thursday of this week decides the year
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

// Today as 0 (Monday) to 6 (Sunday)
export function weekdayIndex(date = new Date()): number {
  return (date.getDay() + 6) % 7;
}
