import type { ReactNode } from 'react';

// Angular: icon.component.html was one big [ngSwitch] over the icon name.
// In React the registry is plain data: an object mapping each name to its SVG shapes.
// Fragments (<>...</>) group several elements without adding a wrapper — like <ng-container>.
const ICONS: Record<string, ReactNode> = {
  'calendar': (
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" />
      <line x1="8" y1="2.5" x2="8" y2="6.5" />
      <line x1="16" y1="2.5" x2="16" y2="6.5" />
    </>
  ),
  'person': (
    <>
      <circle cx="12" cy="8" r="3.3" />
      <path d="M5 21c0-4.2 3.1-7 7-7s7 2.8 7 7" />
    </>
  ),
  'scale': (
    <>
      <path d="M12 3v3" />
      <path d="M5 6h14" />
      <path d="M5 6l-2.5 6a2.5 2.5 0 0 0 5 0L5 6z" />
      <path d="M19 6l-2.5 6a2.5 2.5 0 0 0 5 0L19 6z" />
      <rect x="4" y="14" width="16" height="7" rx="2" />
    </>
  ),
  'cigarette': (
    <>
      <rect x="2" y="11" width="14" height="3.5" rx="0.5" />
      <rect x="12.5" y="11" width="3.5" height="3.5" fill="currentColor" stroke="none" />
      <path d="M17 8c0 1.2 1.2 1.2 1.2 2.4S17 11.8 17 13" />
      <path d="M20 8c0 1.2 1.2 1.2 1.2 2.4S20 11.8 20 13" />
    </>
  ),
  'heart-pulse': (
    <>
      <path d="M12 20.5S3.5 15 3.5 9a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20.5 9c0 2-1 3.8-2.3 5.3" />
      <polyline points="6 12 9 12 10.5 9 12.5 15 14 12 18 12" />
    </>
  ),
  'droplet': (
    <>
      <path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" />
    </>
  ),
  'activity': (
    <>
      <circle cx="17" cy="5" r="2" />
      <path d="M4 21l4-6 3 2 3-6" />
      <path d="M11 11l2.5-3.5 2 1.5 2.5-3" />
    </>
  ),
  'apple': (
    <>
      <path d="M12 8.5c-3 0-5.5 2.4-5.5 6a6.7 6.7 0 0 0 5.5 7c3 0 5.5-3.2 5.5-7 0-3.6-2.5-6-5.5-6z" />
      <path d="M12 8.5c0-2 1-3.5 2.5-4.5" />
    </>
  ),
  'wine': (
    <>
      <path d="M7 3h10" />
      <path d="M7 3c0 5 1 8 5 8s5-3 5-8" />
      <line x1="12" y1="11" x2="12" y2="19" />
      <line x1="8" y1="21" x2="16" y2="21" />
    </>
  ),
  'moon': (
    <>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
    </>
  ),
  'thermometer': (
    <>
      <path d="M12 15V4a2 2 0 1 0-4 0v11a4 4 0 1 0 4 0z" />
      <line x1="10" y1="7" x2="12" y2="7" />
    </>
  ),
  'lungs': (
    <>
      <path d="M12 3v9" />
      <path d="M12 12c-1-1-2-1-3 0c-2 1.5-3 4-2.5 7c0.2 1.3 1.2 1.5 2 0.8c1-1 1.5-2.5 1.5-4.3" />
      <path d="M12 12c1-1 2-1 3 0c2 1.5 3 4 2.5 7c-0.2 1.3-1.2 1.5-2 0.8c-1-1-1.5-2.5-1.5-4.3" />
    </>
  ),
  'salt': (
    <>
      <path d="M8 3h8l1.5 5H6.5z" />
      <path d="M6.5 8h11l-1 12a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8z" />
      <line x1="12" y1="11" x2="12" y2="11.01" />
      <line x1="10" y1="14" x2="10" y2="14.01" />
      <line x1="14" y1="14" x2="14" y2="14.01" />
    </>
  ),
  'ruler': (
    <>
      <rect x="3" y="9" width="18" height="6" rx="1" transform="rotate(-8 12 12)" />
      <line x1="7" y1="9.5" x2="7.7" y2="12.5" />
      <line x1="11" y1="9.5" x2="11.7" y2="12.5" />
      <line x1="15" y1="9.5" x2="15.7" y2="12.5" />
    </>
  ),
  'clock': (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </>
  ),
  'family': (
    <>
      <circle cx="8" cy="7" r="2.6" />
      <circle cx="16" cy="7" r="2.6" />
      <path d="M3 20c0-3.3 2.2-5.5 5-5.5s5 2.2 5 5.5" />
      <path d="M11 20c0-3.3 2.2-5.5 5-5.5s5 2.2 5 5.5" />
    </>
  ),
};

const FALLBACK = <circle cx="12" cy="12" r="8" />;

interface IconProps {
  name: string;
  size?: number;
}

export function Icon({ name, size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="app-icon">
      {ICONS[name] ?? FALLBACK}
    </svg>
  );
}
