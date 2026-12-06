// Picks exercise, food and habit tips from the user's own results and profile
import type { GaugeTier } from '../models/assessment';
import type { UserProfile } from '../models/user-profile';

export type PlanArea = 'move' | 'eat' | 'habits';

/** Why a tip was picked: a check's result, or something in the profile. */
export type PlanReason = { kind: 'check'; key: string; tier: GaugeTier } | { kind: 'bmi' | 'smoking' };

/** One tip. Texts: plan.tips.<id>.title and .text */
export interface PlanTip {
  id: string;
  area: PlanArea;
  icon: string;
  reasons: PlanReason[];
  /** A high result is behind it, so the tip says to talk to a doctor first. */
  doctor: boolean;
}

/** Each tip's section and icon. */
const TIPS: Record<string, { area: PlanArea; icon: string }> = {
  walk30: { area: 'move', icon: 'walk' },
  afterMeals: { area: 'move', icon: 'walk' },
  strength: { area: 'move', icon: 'dumbbell' },
  gentle: { area: 'move', icon: 'activity' },
  daylight: { area: 'move', icon: 'sun' },
  indoorPollen: { area: 'move', icon: 'flower' },
  restWhenIll: { area: 'move', icon: 'bed' },
  fibre: { area: 'eat', icon: 'salad' },
  sugaryDrinks: { area: 'eat', icon: 'droplet' },
  mediterranean: { area: 'eat', icon: 'apple' },
  lowSalt: { area: 'eat', icon: 'salt' },
  potassium: { area: 'eat', icon: 'apple' },
  portions: { area: 'eat', icon: 'scale' },
  enoughEnergy: { area: 'eat', icon: 'salad' },
  regularMeals: { area: 'eat', icon: 'clock' },
  lightDinner: { area: 'eat', icon: 'moon' },
  warmFluids: { area: 'eat', icon: 'coffee' },
  sleepSchedule: { area: 'habits', icon: 'bed' },
  screens: { area: 'habits', icon: 'phone' },
  migraineDiary: { area: 'habits', icon: 'calendar' },
  pollen: { area: 'habits', icon: 'nose' },
  alcohol: { area: 'habits', icon: 'wine' },
  smokingQuit: { area: 'habits', icon: 'cigarette' },
};

/** Tips for a check whose result is moderate or high. */
const BY_CHECK: Record<string, string[]> = {
  diabetes: ['walk30', 'afterMeals', 'fibre', 'sugaryDrinks'],
  heart: ['walk30', 'strength', 'mediterranean', 'alcohol'],
  hypertension: ['lowSalt', 'potassium', 'walk30', 'alcohol'],
  sleep: ['sleepSchedule', 'screens', 'daylight', 'lightDinner'],
  migraine: ['migraineDiary', 'regularMeals', 'sleepSchedule', 'gentle'],
  allergy: ['pollen', 'indoorPollen'],
  cold: ['restWhenIll', 'warmFluids'],
};

/** When every result is low: a few tips to keep it that way. */
const KEEP_UP = ['walk30', 'mediterranean', 'sleepSchedule'];

// The keep-it-up tips, without a reason
export function keepUpTips(): PlanTip[] {
  return KEEP_UP.map((id) => ({ id, ...TIPS[id], reasons: [], doctor: false }));
}

/** The latest result band of each check that has one. */
export type PlanInput = { key: string; tier: GaugeTier }[];

// Every tip that fits the results and profile, the most urgent first, each listed once with all its reasons
export function buildPlan(results: PlanInput, profile: UserProfile, bmi: number): PlanTip[] {
  const tips = new Map<string, PlanTip>();
  // Adds a tip, or one more reason to a tip already picked
  const add = (id: string, reason: PlanReason) => {
    const tip = tips.get(id) ?? { id, ...TIPS[id], reasons: [], doctor: false };
    tip.reasons.push(reason);
    if (reason.kind === 'check' && reason.tier === 'high') tip.doctor = true;
    tips.set(id, tip);
  };

  // High results first, so their tips come first
  const flagged = results
    .filter((r) => r.tier !== 'low')
    .sort((a, b) => (a.tier === 'high' ? -1 : b.tier === 'high' ? 1 : 0));
  for (const r of flagged) for (const id of BY_CHECK[r.key] ?? []) add(id, { kind: 'check', key: r.key, tier: r.tier });

  if (bmi >= 25) ['portions', 'walk30'].forEach((id) => add(id, { kind: 'bmi' }));
  else if (bmi > 0 && bmi < 18.5) add('enoughEnergy', { kind: 'bmi' });
  if (profile.smokingStatus === 'current') add('smokingQuit', { kind: 'smoking' });

  return [...tips.values()];
}
