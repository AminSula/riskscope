import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type Level = '' | 'none' | 'mild' | 'moderate' | 'severe';
type AllergyForm = {
  sneezing: Level;
  nose: Level;
  eyes: Level;
  days: '' | 'few' | 'most';
  weeks: '' | 'few' | 'many';
  sleep: '' | 'no' | 'yes';
  daily: '' | 'no' | 'yes';
  chest: '' | 'no' | 'yes';
  meds: '' | 'no' | 'yes';
  medsHelp: '' | 'well' | 'partly' | 'no';
};

const defaultForm: AllergyForm = {
  sneezing: '',
  nose: '',
  eyes: '',
  days: '',
  weeks: '',
  sleep: '',
  daily: '',
  chest: '',
  meds: '',
  medsHelp: '',
};

const SYMPTOM = opts({ none: 0, mild: 1, moderate: 2, severe: 3 });

const QUESTIONS: QuestionDef[] = [
  { field: 'sneezing', icon: 'flower', options: SYMPTOM },
  { field: 'nose', icon: 'nose', options: SYMPTOM },
  { field: 'eyes', icon: 'eye', options: SYMPTOM },
  { field: 'days', icon: 'calendar', options: opts({ few: 0, most: 2 }) },
  { field: 'weeks', icon: 'calendar', options: opts({ few: 0, many: 2 }), showIf: (f) => f.days === 'most' },
  { field: 'sleep', icon: 'moon', options: opts({ no: 0, yes: 2 }) },
  { field: 'daily', icon: 'activity', options: opts({ no: 0, yes: 2 }) },
  { field: 'chest', icon: 'lungs', options: opts({ no: 0, yes: 3 }) },
  { field: 'meds', icon: 'pill', options: opts({ no: 0, yes: 0 }) },
  {
    field: 'medsHelp',
    icon: 'pill',
    options: opts({ well: 0, partly: 1, no: 2 }),
    showIf: (f) => f.meds === 'yes',
  },
];

function AllergyAdvice({ tierKey, form, details, callout }: AdviceProps<AllergyForm>) {
  const { t } = useTranslation();
  return (
    <>
      <p>{t(`assess.allergy.advice.${tierKey}`)}</p>
      {tierKey !== 'severe' && details(<Lines k={`assess.allergy.advice.${tierKey}Details`} ordered />)}
      {form.chest === 'yes' && callout(t('assess.allergy.advice.chestCallout'))}
    </>
  );
}

const bad = (v: Level) => v === 'moderate' || v === 'severe';

export const allergy = defineAssessment<AllergyForm>({
  key: 'allergy',
  icon: 'flower',
  defaultForm,
  questions: QUESTIONS,
  profileFields: [],
  maxScore: 22,
  computeTotal: (f, profile) => sumTilePoints(QUESTIONS, f, profile),
  tiers: [
    { key: 'mild', max: 6, gaugeTier: 'low' },
    { key: 'moderate', max: 12, gaugeTier: 'moderate' },
    { key: 'severe', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: AllergyAdvice,
  tips: (f) => [
    ...(f.daily === 'yes' || bad(f.sneezing) || bad(f.nose) ? ['pollen'] : []),
    ...(f.sleep === 'yes' ? ['bedroom'] : []),
    ...(bad(f.eyes) ? ['eyes'] : []),
    ...(f.meds === 'no' ? ['tryMeds'] : []),
    ...(f.meds === 'yes' && (f.medsHelp === 'partly' || f.medsHelp === 'no') ? ['notControlled'] : []),
    ...(f.chest === 'yes' ? ['asthma'] : []),
  ],
  recheckDays: 30,
});
