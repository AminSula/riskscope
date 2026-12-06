import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type ColdForm = {
  duration: '' | 'under2' | '3-7' | '8-14' | 'over14';
  nasal: '' | 'mild' | 'moderate' | 'severe';
  cough: '' | 'mild' | 'moderate' | 'severe';
  fatigue: '' | 'mild' | 'moderate' | 'severe';
  fever: '' | 'none' | 'low' | 'high';
};

const defaultForm: ColdForm = { duration: '', nasal: '', cough: '', fatigue: '', fever: '' };

// Texts live in i18n/<lang>/cold.ts
const QUESTIONS: QuestionDef[] = [
  // On purpose not rising step by step: a cold peaks around days 3 to 7 (most points), eases in week two
  // (fewer points), and symptoms lasting over two weeks are worth a closer look (more points again).
  { field: 'duration', icon: 'clock', options: opts({ under2: 0, '3-7': 3, '8-14': 1, over14: 3 }) },
  { field: 'nasal', icon: 'nose', options: opts({ mild: 0, moderate: 2, severe: 4 }) },
  { field: 'cough', icon: 'lungs', options: opts({ mild: 0, moderate: 2, severe: 5 }) },
  { field: 'fatigue', icon: 'moon', options: opts({ mild: 0, moderate: 3, severe: 6 }) },
  { field: 'fever', icon: 'thermometer', options: opts({ none: 0, low: 3, high: 5 }) },
];

// Advice for the band, plus a note when symptoms last over two weeks
function ColdAdvice({ tierKey, form, details, callout }: AdviceProps<ColdForm>) {
  const { t } = useTranslation();
  return (
    <>
      {tierKey === 'mild' && (
        <>
          <p>{t('assess.cold.advice.mild')}</p>
          {details(<Lines k="assess.cold.advice.mildDetails" ordered />)}
        </>
      )}
      {tierKey === 'moderate' && (
        <>
          <p>{t('assess.cold.advice.moderate')}</p>
          {details(<Lines k="assess.cold.advice.moderateDetails" ordered />)}
        </>
      )}
      {tierKey === 'severe' && <p>{t('assess.cold.advice.severe')}</p>}
      {form.duration === 'over14' && callout(t('assess.cold.advice.longCallout'))}
    </>
  );
}

export const cold = defineAssessment<ColdForm>({
  key: 'cold',
  icon: 'thermometer',
  defaultForm,
  questions: QUESTIONS,
  profileFields: [],
  maxScore: 23, // 3 + 4 + 5 + 6 + 5
  // Adds up the answers
  computeTotal: (f) => sumTilePoints(QUESTIONS, f),
  tiers: [
    { key: 'mild', max: 5, gaugeTier: 'low' },
    { key: 'moderate', max: 12, gaugeTier: 'moderate' },
    { key: 'severe', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: ColdAdvice,
  // Picks tips that match the answers
  tips: (f) => [
    ...(f.fever === 'low' || f.fever === 'high' ? ['fluids'] : []),
    ...(f.fatigue === 'moderate' || f.fatigue === 'severe' ? ['rest'] : []),
    ...(f.cough === 'moderate' || f.cough === 'severe' ? ['throat'] : []),
    ...(f.duration === 'over14' ? ['doctor'] : []),
  ],
});
