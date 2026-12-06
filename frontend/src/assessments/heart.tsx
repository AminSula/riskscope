import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { bmiOf } from '../models/user-profile';
import { defineAssessment, opts, sumTilePoints } from './define';

type HeartForm = {
  family: '' | 'no' | 'yes';
  bp: '' | 'no' | 'yes';
  chol: '' | 'no' | 'yes';
  activity: '' | 'yes' | 'no';
  diabetes: '' | 'no' | 'yes';
  diet: '' | 'yes' | 'no';
};

const defaultForm: HeartForm = { family: '', bp: '', chol: '', activity: '', diabetes: '', diet: '' };

const QUESTIONS: QuestionDef[] = [
  { field: 'family', fact: 'familyHeart', icon: 'family', options: opts({ no: 0, yes: 4 }) },
  { field: 'bp', icon: 'heart-pulse', options: opts({ no: 0, yes: 3 }) },
  { field: 'chol', icon: 'flask', options: opts({ no: 0, yes: 3 }) },
  { field: 'activity', icon: 'activity', options: opts({ yes: 0, no: 2 }) },
  { field: 'diabetes', icon: 'droplet', options: opts({ no: 0, yes: 5 }) },
  { field: 'diet', icon: 'apple', options: opts({ yes: 0, no: 2 }) },
];

function agePoints(age: number | null): number {
  const a = age ?? 0;
  if (a < 45) return 0;
  if (a <= 54) return 3;
  if (a <= 64) return 6;
  return 10;
}

function bmiPoints(bmi: number): number {
  if (!bmi || bmi < 25) return 0;
  if (bmi < 30) return 2;
  if (bmi < 35) return 4;
  return 6;
}

function HeartAdvice({ tierKey, total, form, profile, details }: AdviceProps<HeartForm>) {
  const { t } = useTranslation();
  const bmi = bmiOf(profile);
  const smokes = profile.smokingStatus === 'current' || profile.smokingStatus === 'quit-recent';
  const a = (k: string) => t(`assess.heart.advice.${k}`);

  switch (tierKey) {
    case 'low':
      return (
        <>
          <p>{a('low')}</p>
          {details(<p>{a('lowDetails')}</p>)}
        </>
      );
    case 'moderate':
      return (
        <>
          <p>{a('moderate')}</p>
          {details(
            <ol>
              <li>{a('moderateActivity')}</li>
              {form.diet === 'no' && <li>{a('moderateDiet')}</li>}
              {(form.bp === 'yes' || form.chol === 'yes') && <li>{a('moderateMeds')}</li>}
              {smokes && <li>{a('moderateSmoking')}</li>}
              {bmi > 0 && bmi < 18.5 && <li>{a('moderateUnderweight')}</li>}
              {bmi >= 18.5 && bmi < 25 && <li>{a('moderateHealthyWeight')}</li>}
              {bmi >= 25 && <li>{a('moderateOverweight')}</li>}
            </ol>,
          )}
        </>
      );
    default:
      return <p>{a(total <= 15 ? 'high' : 'veryHigh')}</p>;
  }
}

export const heart = defineAssessment<HeartForm>({
  key: 'heart',
  icon: 'heart-pulse',
  defaultForm,
  questions: QUESTIONS,
  profileFields: ['age', 'weight-height', 'smoking'],
  maxScore: 40,
  computeTotal: (f, profile) =>
    agePoints(profile.age) +
    (profile.smokingStatus === 'current' || profile.smokingStatus === 'quit-recent' ? 5 : 0) +
    bmiPoints(bmiOf(profile)) +
    sumTilePoints(QUESTIONS, f),
  tiers: [
    { key: 'low', max: 5, gaugeTier: 'low' },
    { key: 'moderate', max: 10, gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: HeartAdvice,
  tips: (f) => [
    ...(f.activity === 'no' ? ['activity'] : []),
    ...(f.diet === 'no' ? ['diet'] : []),
    ...(f.bp === 'yes' || f.chol === 'yes' ? ['meds'] : []),
    ...(f.diabetes === 'yes' ? ['diabetes'] : []),
    ...(f.family === 'yes' ? ['family'] : []),
  ],
  recheckDays: 180,
});
