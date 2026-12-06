import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { bmiOf } from '../models/user-profile';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type HypertensionForm = {
  family: '' | 'none' | 'one' | 'multiple';
  sodium: '' | 'rare' | 'sometimes' | 'regular';
  activity: '' | 'yes' | 'no';
  alcohol: '' | 'rare' | 'occasion' | 'regular';
  stress: '' | 'no' | 'yes';
};

const defaultForm: HypertensionForm = { family: '', sodium: '', activity: '', alcohol: '', stress: '' };

// Texts live in i18n/<lang>/hypertension.ts
const QUESTIONS: QuestionDef[] = [
  { field: 'family', fact: 'familyBloodPressure', icon: 'family', options: opts({ none: 0, one: 4, multiple: 7 }) },
  { field: 'sodium', icon: 'salt', options: opts({ rare: 0, sometimes: 3, regular: 6 }) },
  { field: 'activity', icon: 'activity', options: opts({ yes: 0, no: 5 }) },
  { field: 'alcohol', icon: 'wine', options: opts({ rare: 0, occasion: 2, regular: 4 }) },
  { field: 'stress', icon: 'moon', options: opts({ no: 0, yes: 3 }) },
];

// Points for age
function agePoints(age: number | null): number {
  const a = age ?? 0;
  if (a < 40) return 0;
  if (a <= 55) return 3;
  if (a <= 69) return 6;
  return 10;
}

// Points for BMI
function bmiPoints(bmi: number): number {
  if (!bmi || bmi < 25) return 0;
  if (bmi < 30) return 3;
  return 6;
}

// Advice text for each result band
function HypertensionAdvice({ tierKey, profile, details }: AdviceProps<HypertensionForm>) {
  const { t } = useTranslation();
  const bmi = bmiOf(profile);
  switch (tierKey) {
    case 'low':
      return (
        <>
          <p>{t('assess.hypertension.advice.low')}</p>
          {details(<p>{t('assess.hypertension.advice.lowDetails')}</p>)}
        </>
      );
    case 'moderate':
      return (
        <>
          <p>{t('assess.hypertension.advice.moderate')}</p>
          {details(
            <Lines
              k="assess.hypertension.advice.moderateDetails"
              ordered
              extra={bmi >= 25 ? [t('assess.hypertension.advice.moderateWeight')] : []}
            />,
          )}
        </>
      );
    default:
      return <p>{t('assess.hypertension.advice.high')}</p>;
  }
}

export const hypertension = defineAssessment<HypertensionForm>({
  key: 'hypertension',
  icon: 'gauge',
  defaultForm,
  questions: QUESTIONS,
  profileFields: ['age', 'weight-height'],
  maxScore: 41,
  // Adds up age, BMI and the answers
  computeTotal: (f, profile) => agePoints(profile.age) + bmiPoints(bmiOf(profile)) + sumTilePoints(QUESTIONS, f),
  tiers: [
    { key: 'low', max: 10, gaugeTier: 'low' },
    { key: 'moderate', max: 20, gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: HypertensionAdvice,
  // Picks tips that match the answers
  tips: (f) => [
    ...(f.sodium === 'sometimes' || f.sodium === 'regular' ? ['sodium'] : []),
    ...(f.activity === 'no' ? ['activity'] : []),
    ...(f.alcohol === 'regular' ? ['alcohol'] : []),
    ...(f.stress === 'yes' ? ['stress'] : []),
  ],
  recheckDays: 180,
});
