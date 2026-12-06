interface ProgressBarProps {
  answered: number;
  total: number;
}

export function ProgressBar({ answered, total }: ProgressBarProps) {
  // Angular: a `get pct()` getter. A component function re-runs on every render,
  // so a plain const is always up to date.
  const pct = total ? Math.round((answered / total) * 100) : 0;
  return (
    <div className="progress-bar">
      <div className="progress-bar__label">
        {answered} of {total} answered
      </div>
      <div className="progress-bar__track">
        {/* Angular: [style.width.%]="pct" → style is an object, numbers need the unit spelled out. */}
        <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
