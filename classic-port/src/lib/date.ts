/**
 * Whole calendar days between an ISO timestamp and now.
 * FIX vs Angular: the Angular nudge used 24-hour blocks, so a check done last night at 23:00
 * still read "Checked today" the next morning. This counts calendar days instead.
 */
export function calendarDaysSince(iso: string, now = new Date()): number {
  const then = new Date(iso);
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((startOf(now) - startOf(then)) / 86_400_000);
}

export function nudgeText(iso: string): string {
  const days = calendarDaysSince(iso);
  if (days <= 0) return 'Checked today';
  if (days === 1) return 'Checked yesterday';
  if (days < 14) return `Checked ${days} days ago`;
  const weeks = Math.floor(days / 7);
  return `Checked ${weeks} week${weeks === 1 ? '' : 's'} ago — worth a re-check?`;
}
