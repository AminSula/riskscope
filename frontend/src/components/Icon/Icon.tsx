import type { ReactNode } from 'react';

// Every icon as SVG shapes on a 24x24 grid, looked up by name
const ICONS: Record<string, ReactNode> = {
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" />
      <line x1="8" y1="2.5" x2="8" y2="6.5" />
      <line x1="16" y1="2.5" x2="16" y2="6.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.3" />
      <path d="M5 21c0-4.2 3.1-7 7-7s7 2.8 7 7" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v3" />
      <path d="M5 6h14" />
      <path d="M5 6l-2.5 6a2.5 2.5 0 0 0 5 0L5 6z" />
      <path d="M19 6l-2.5 6a2.5 2.5 0 0 0 5 0L19 6z" />
      <rect x="4" y="14" width="16" height="7" rx="2" />
    </>
  ),
  cigarette: (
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
  droplet: (
    <>
      <path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" />
    </>
  ),
  activity: (
    <>
      <circle cx="17" cy="5" r="2" />
      <path d="M4 21l4-6 3 2 3-6" />
      <path d="M11 11l2.5-3.5 2 1.5 2.5-3" />
    </>
  ),
  apple: (
    <>
      <path d="M12 8.5c-3 0-5.5 2.4-5.5 6a6.7 6.7 0 0 0 5.5 7c3 0 5.5-3.2 5.5-7 0-3.6-2.5-6-5.5-6z" />
      <path d="M12 8.5c0-2 1-3.5 2.5-4.5" />
    </>
  ),
  wine: (
    <>
      <path d="M7 3h10" />
      <path d="M7 3c0 5 1 8 5 8s5-3 5-8" />
      <line x1="12" y1="11" x2="12" y2="19" />
      <line x1="8" y1="21" x2="16" y2="21" />
    </>
  ),
  moon: (
    <>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
    </>
  ),
  thermometer: (
    <>
      <path d="M12 15V4a2 2 0 1 0-4 0v11a4 4 0 1 0 4 0z" />
      <line x1="10" y1="7" x2="12" y2="7" />
    </>
  ),
  lungs: (
    <>
      <path d="M12 3v9" />
      <path d="M12 12c-1-1-2-1-3 0c-2 1.5-3 4-2.5 7c0.2 1.3 1.2 1.5 2 0.8c1-1 1.5-2.5 1.5-4.3" />
      <path d="M12 12c1-1 2-1 3 0c2 1.5 3 4 2.5 7c-0.2 1.3-1.2 1.5-2 0.8c-1-1-1.5-2.5-1.5-4.3" />
    </>
  ),
  salt: (
    <>
      <path d="M8 3h8l1.5 5H6.5z" />
      <path d="M6.5 8h11l-1 12a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8z" />
      <line x1="12" y1="11" x2="12" y2="11.01" />
      <line x1="10" y1="14" x2="10" y2="14.01" />
      <line x1="14" y1="14" x2="14" y2="14.01" />
    </>
  ),
  ruler: (
    <>
      <rect x="3" y="9" width="18" height="6" rx="1" transform="rotate(-8 12 12)" />
      <line x1="7" y1="9.5" x2="7.7" y2="12.5" />
      <line x1="11" y1="9.5" x2="11.7" y2="12.5" />
      <line x1="15" y1="9.5" x2="15.7" y2="12.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </>
  ),
  family: (
    <>
      <circle cx="8" cy="7" r="2.6" />
      <circle cx="16" cy="7" r="2.6" />
      <path d="M3 20c0-3.3 2.2-5.5 5-5.5s5 2.2 5 5.5" />
      <path d="M11 20c0-3.3 2.2-5.5 5-5.5s5 2.2 5 5.5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v6L4.8 18.2A1.9 1.9 0 0 0 6.5 21h11a1.9 1.9 0 0 0 1.7-2.8L14 9V3" />
      <path d="M7.2 15h9.6" />
    </>
  ),
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 9v11h12V9" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20.5c.8-3.9 3.8-6 7.5-6s6.7 2.1 7.5 6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h10" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  'arrow-left': (
    <>
      <path d="M11 6l-6 6 6 6" />
      <path d="M5 12h14" />
    </>
  ),
  check: (
    <>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </>
  ),
  'chevron-down': (
    <>
      <path d="M6 9l6 6 6-6" />
    </>
  ),
  gauge: (
    <>
      <path d="M3.5 16a8.5 8.5 0 1 1 17 0" />
      <path d="M12 16l4-5" />
      <circle cx="12" cy="16" r="1.4" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.3-4.6L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.3 4.6L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
  'trend-down': (
    <>
      <path d="M3 7l6 6 4-4 8 8" />
      <path d="M21 11v6h-6" />
    </>
  ),
  'trend-up': (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M21 13V7h-6" />
    </>
  ),
  'trend-flat': (
    <>
      <path d="M3 12h16" />
      <path d="M16 8l4 4-4 4" />
    </>
  ),
  walk: (
    <>
      <circle cx="13" cy="4.5" r="1.8" />
      <path d="M10 21l2.5-6.5L15 17v4" />
      <path d="M7 12l3-4.5 4 1 2.5 3.5" />
      <path d="M12.5 14.5 11 8.5" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
    </>
  ),
  salad: (
    <>
      <path d="M3 11h18a9 9 0 0 1-18 0z" />
      <path d="M7 11c0-2.5 1.5-4.5 4-5M12 11c.5-3 2.5-5 6-5.5-.3 2.5-1.6 4.4-4 5.5" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M5 3v6a5 5 0 0 0 10 0V3" />
      <path d="M10 14v2a5 5 0 0 0 10 0v-2" />
      <circle cx="20" cy="12" r="2" />
    </>
  ),
  'chevron-right': <path d="M9 6l6 6-6 6" />,
  'arrow-right': (
    <>
      <path d="M13 6l6 6-6 6" />
      <path d="M19 12H5" />
    </>
  ),
  list: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" />
    </>
  ),
  save: (
    <>
      <path d="M5 4h11l3 3v13H5z" />
      <path d="M8 4v5h7V4M8 20v-6h8v6" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  'chevron-up': <path d="M6 15l6-6 6 6" />,
  nose: (
    <>
      <path d="M11.5 3c0 4.5-4.5 8-4.5 11.5A3.5 3.5 0 0 0 10.5 18h1" />
      <path d="M14.5 13.5c1.6.5 3 1.6 3 3.1a2.4 2.4 0 0 1-2.4 2.4h-1.6" />
    </>
  ),
  flower: (
    <>
      <circle cx="12" cy="4.6" r="2.3" />
      <circle cx="15.4" cy="8" r="2.3" />
      <circle cx="12" cy="11.4" r="2.3" />
      <circle cx="8.6" cy="8" r="2.3" />
      <path d="M12 13.7V21" />
      <path d="M12 18c-2.6 0-4.2-1.4-4.7-3.6 2.6 0 4.2 1.4 4.7 3.6z" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  pill: (
    <>
      <rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" />
      <path d="M9.5 9.5l5 5" />
    </>
  ),
  brain: (
    <>
      <path d="M11 5.5a2.5 2.5 0 0 0-5 1 3 3 0 0 0-2 5.2A3 3 0 0 0 6.5 18a2.5 2.5 0 0 0 4.5 1.5z" />
      <path d="M13 5.5a2.5 2.5 0 0 1 5 1 3 3 0 0 1 2 5.2 3 3 0 0 1-2.5 6.3 2.5 2.5 0 0 1-4.5 1.5z" />
    </>
  ),
  stairs: <path d="M3 20h5v-4h4v-4h4V8h5" />,
  bed: (
    <>
      <path d="M3 6v14M3 16h18v4" />
      <path d="M21 16v-3a3 3 0 0 0-3-3h-7v6" />
      <circle cx="7" cy="12.5" r="1.8" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </>
  ),
  coffee: (
    <>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3.5c0 1 1 1 1 2M12 3.5c0 1 1 1 1 2" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
      <path d="M3.5 4v4.5H8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="M7 10.5l5 5 5-5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  printer: (
    <>
      <path d="M7 9V3.5h10V9" />
      <rect x="3.5" y="9" width="17" height="8" rx="2" />
      <rect x="7" y="14" width="10" height="6.5" rx="1" />
    </>
  ),
  'wifi-off': (
    <>
      <path d="M3 3l18 18" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M5 12.5a10 10 0 0 1 4.5-2.5M14.5 10a10 10 0 0 1 4.5 2.5" />
      <path d="M2 8.5a15 15 0 0 1 4-2.5M10.5 5.1A15 15 0 0 1 22 8.5" />
      <path d="M12 20h.01" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
};

const FALLBACK = <circle cx="12" cy="12" r="8" />;

interface IconProps {
  name: string;
  size?: number;
}

// Draws one icon in the current text colour
export function Icon({ name, size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name] ?? FALLBACK}
    </svg>
  );
}
