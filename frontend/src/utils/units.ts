import type { Measure } from '../models/assessment';

export type Units = 'metric' | 'imperial';

const LB_PER_KG = 2.20462;
const CM_PER_IN = 2.54;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function toDisplay(metric: number, measure: Measure, units: Units): number {
  if (units === 'metric') return metric;
  return round1(measure === 'weight' ? metric * LB_PER_KG : metric / CM_PER_IN);
}

export function fromDisplay(shown: number, measure: Measure, units: Units): number {
  if (units === 'metric') return shown;
  return round1(measure === 'weight' ? shown / LB_PER_KG : shown * CM_PER_IN);
}

export function unitFor(measure: Measure, units: Units): string {
  if (measure === 'weight') return units === 'metric' ? 'kg' : 'lb';
  return units === 'metric' ? 'cm' : 'in';
}

export function cmToFeetInches(cm: number): { ft: number; inch: number } {
  const totalIn = Math.round(cm / CM_PER_IN);
  return { ft: Math.floor(totalIn / 12), inch: totalIn % 12 };
}

export function feetInchesToCm(ft: number, inch: number): number {
  return round1((ft * 12 + inch) * CM_PER_IN);
}
