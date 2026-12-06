import type { GaugeTier } from '../../models/assessment';
import styles from './Mascot.module.scss';

export type MascotMood = 'thinking' | 'happy' | 'neutral' | 'concerned';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
}

const ink = {
  stroke: 'currentColor',
  strokeWidth: 3,
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;
const face = { stroke: 'currentColor', strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round' } as const;

// The little doctor drawn in lines, with a face that matches the mood
export function Mascot({ mood = 'neutral', size = 72 }: MascotProps) {
  return (
    <svg width={size} height={size * 1.05} viewBox="0 0 100 100" className={styles.mascot} aria-hidden="true">
      {/* coat */}
      <path d="M14 94 C14 68 30 55 30 55 C30 55 40 66 50 66 C60 66 70 55 70 55 C70 55 86 68 86 94 Z" {...ink} />
      {/* head */}
      <path d="M30 30 C30 16 39 8 50 8 C61 8 70 16 70 30 C70 46 61 60 50 60 C39 60 30 46 30 30 Z" {...ink} />
      {/* hair */}
      <path d="M31 24 C36 16 42 20 50 22 C58 24 64 18 69 25" {...ink} />
      {/* stethoscope */}
      <path d="M34 58 C34 66 34 72 40 76" {...ink} />
      <path d="M66 58 C66 65 68 68 68 72" {...ink} />
      <path d="M40 76 C40 84 46 90 54 88 C60 86 62 80 58 76" {...ink} />
      <circle cx="68" cy="79" r="4.5" {...ink} />

      <MascotFace mood={mood} />
    </svg>
  );
}

// The mouth (and thought bubbles) for each mood
function MascotFace({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'happy':
      return <path d="M42 44 Q50 50 58 44" {...face} />;
    case 'thinking':
      return (
        <g>
          <line x1="44" y1="46" x2="56" y2="46" {...face} />
          <circle cx="80" cy="16" r="1.8" fill="currentColor" />
          <circle cx="86" cy="9" r="2.6" fill="currentColor" />
          <circle cx="93" cy="1" r="3.6" fill="currentColor" />
        </g>
      );
    case 'concerned':
      return <path d="M43 47 Q50 42 57 47" {...face} />;
    default:
      return <line x1="44" y1="46" x2="56" y2="46" {...face} />;
  }
}

// Happy for low risk, thinking for moderate, concerned for high
export function moodForTier(tier: GaugeTier): MascotMood {
  if (tier === 'low') return 'happy';
  if (tier === 'moderate') return 'thinking';
  return 'concerned';
}
