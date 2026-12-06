// A tiny line of the scores, oldest to newest, for the closed history cards (decoration only)
export function Sparkline({ values, max, className }: { values: number[]; max: number; className?: string }) {
  const w = 72;
  const h = 24;
  const pad = 3;
  // Spreads the points across the width; a higher score sits higher
  const points = values.map((v, i) => {
    const x = pad + (i / Math.max(1, values.length - 1)) * (w - pad * 2);
    const y = h - pad - (Math.min(v, max) / Math.max(1, max)) * (h - pad * 2);
    return [x, y] as const;
  });
  const last = points[points.length - 1];
  return (
    <svg className={className} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline
        points={points.map(([x, y]) => `${x},${y}`).join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="2.5" fill="currentColor" />
    </svg>
  );
}
