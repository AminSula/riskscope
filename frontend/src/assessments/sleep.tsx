import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type YesNo = '' | 'no' | 'yes';
type SleepForm = {
  hours: '' | 'lt5' | '5-6' | '7-9' | 'gt9';
  latency: '' | 'lt15' | '15-30' | '30-60' | 'gt60';
  wakings: '' | 'rarely' | 'weekly' | 'most';
  refreshed: '' | 'usually' | 'sometimes' | 'rarely';
  daytime: '' | 'rarely' | 'sometimes' | 'often';
  schedule: '' | 'yes' | 'no';
  screens: YesNo;
  caffeine: YesNo;
  snoring: '' | 'no' | 'yes' | 'unknown';
  apnea: YesNo;
};

const defaultForm: SleepForm = {
  hours: '',
  latency: '',
  wakings: '',
  refreshed: '',
  daytime: '',
  schedule: '',
  screens: '',
  caffeine: '',
  snoring: '',
  apnea: '',
};

// Sleep habits over the last month. Texts: i18n/<lang>/sleep.ts
const QUESTIONS: QuestionDef[] = [
  { field: 'hours', icon: 'clock', options: opts({ lt5: 3, '5-6': 2, '7-9': 0, gt9: 1 }) },
  { field: 'latency', icon: 'bed', options: opts({ lt15: 0, '15-30': 1, '30-60': 2, gt60: 3 }) },
  { field: 'wakings', icon: 'moon', options: opts({ rarely: 0, weekly: 1, most: 2 }) },
  { field: 'refreshed', icon: 'sun', options: opts({ usually: 0, sometimes: 1, rarely: 2 }) },
  { field: 'daytime', icon: 'eye', options: opts({ rarely: 0, sometimes: 1, often: 2 }) },
  { field: 'schedule', icon: 'calendar', options: opts({ yes: 0, no: 1 }) },
  { field: 'screens', icon: 'phone', options: opts({ no: 0, yes: 1 }) },
  { field: 'caffeine', icon: 'coffee', options: opts({ no: 0, yes: 1 }) },
  { field: 'snoring', icon: 'lungs', options: opts({ no: 0, yes: 1, unknown: 0 }) },
  // Only asked when you snore loudly
  { field: 'apnea', icon: 'lungs', options: opts({ no: 0, yes: 3 }), showIf: (f) => f.snoring === 'yes' },
];

// Advice for the band, plus a sleep apnoea note
function SleepAdvice({ tierKey, form, details, callout }: AdviceProps<SleepForm>) {
  const { t } = useTranslation();
  return (
    <>
      <p>{t(`assess.sleep.advice.${tierKey}`)}</p>
      {tierKey !== 'good' && details(<Lines k={`assess.sleep.advice.${tierKey}Details`} ordered />)}
      {form.snoring === 'yes' && form.apnea === 'yes' && callout(t('assess.sleep.advice.apneaCallout'))}
    </>
  );
}

export const sleep = defineAssessment<SleepForm>({
  key: 'sleep',
  icon: 'bed',
  defaultForm,
  questions: QUESTIONS,
  profileFields: [],
  maxScore: 19, // 3 + 3 + 2 + 2 + 2 + 1 + 1 + 1 + 1 + 3
  // Adds up the answers (skipped questions count 0)
  computeTotal: (f, profile) => sumTilePoints(QUESTIONS, f, profile),
  tiers: [
    { key: 'good', max: 4, gaugeTier: 'low' },
    { key: 'fair', max: 9, gaugeTier: 'moderate' },
    { key: 'poor', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: SleepAdvice,
  // Picks tips that match the answers
  tips: (f) => [
    ...(f.hours === 'lt5' || f.hours === '5-6' ? ['hours'] : []),
    ...(f.schedule === 'no' ? ['schedule'] : []),
    ...(f.screens === 'yes' ? ['screens'] : []),
    ...(f.caffeine === 'yes' ? ['caffeine'] : []),
    ...(f.latency === '30-60' || f.latency === 'gt60' ? ['latency'] : []),
    ...(f.daytime === 'often' ? ['daytime'] : []),
    ...(f.snoring === 'yes' && f.apnea === 'yes' ? ['apnea'] : []),
  ],
  recheckDays: 30,
});
