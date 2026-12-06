import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type DiabetesForm = {
  descent: '' | 'no' | 'yes';
  birthplace: '' | 'asia' | 'mena-se' | 'other';
  historywithdiabetes: '' | 'no' | 'yes';
  glucosehistory: '' | 'no' | 'yes';
  bpmedication: '' | 'no' | 'yes';
  vegfruit: '' | 'everyday' | 'noteveryday';
  physicalactivity: '' | 'yes' | 'no';
  waistMeasurement: number | null;
};

const defaultForm: DiabetesForm = {
  descent: '',
  birthplace: '',
  historywithdiabetes: '',
  glucosehistory: '',
  bpmedication: '',
  vegfruit: '',
  physicalactivity: '',
  waistMeasurement: null,
};

// Follows the official AUSDRISK form. Texts live in i18n/<lang>/diabetes.ts.
const QUESTIONS: QuestionDef[] = [
  { field: 'descent', fact: 'descent', icon: 'family', options: opts({ no: 0, yes: 2 }) },
  { field: 'birthplace', fact: 'birthplace', icon: 'globe', options: opts({ asia: 2, 'mena-se': 2, other: 0 }) },
  { field: 'historywithdiabetes', fact: 'familyDiabetes', icon: 'family', options: opts({ no: 0, yes: 3 }) },
  // Women also get "or pregnancy" in the question (gestational diabetes counts).
  {
    field: 'glucosehistory',
    fact: 'highGlucoseEver',
    icon: 'droplet',
    options: opts({ no: 0, yes: 6 }),
    context: (_f, p) => (p.gender === 'female' ? 'female' : undefined),
  },
  { field: 'bpmedication', icon: 'heart-pulse', options: opts({ no: 0, yes: 2 }) },
  { field: 'vegfruit', icon: 'apple', options: opts({ everyday: 0, noteveryday: 1 }) },
  { field: 'physicalactivity', icon: 'activity', options: opts({ yes: 0, no: 2 }) },
];

// Points for age (AUSDRISK bands)
function agePoints(age: number | null): number {
  const a = age ?? 0;
  if (a < 35) return 0;
  if (a <= 44) return 2;
  if (a <= 54) return 4;
  if (a <= 64) return 6;
  return 8;
}

// Points for waist size; lower cut-offs for people of Asian or Aboriginal descent.
// The descent question also covers Pacific Islander and Māori people, so they get the lower cut-offs too
// (AUSDRISK keeps those for Asian, Aboriginal and Torres Strait Islander people). The footnote says so.
function waistPoints(f: DiabetesForm, profile: UserProfile): number {
  const waist = f.waistMeasurement ?? 0;
  const asian = f.birthplace === 'asia' || f.descent === 'yes';
  if (profile.gender === 'male')
    return asian ? (waist < 90 ? 0 : waist <= 100 ? 4 : 7) : waist < 102 ? 0 : waist <= 110 ? 4 : 7;
  if (profile.gender === 'female')
    return asian ? (waist < 80 ? 0 : waist <= 90 ? 4 : 7) : waist < 88 ? 0 : waist <= 100 ? 4 : 7;
  return 0;
}

// Advice text for each result band
function DiabetesAdvice({ tierKey, total, details }: AdviceProps<DiabetesForm>) {
  const { t } = useTranslation();
  switch (tierKey) {
    case 'low':
      return <Lines k="assess.diabetes.advice.low" />;
    case 'intermediate':
      return (
        <>
          <p>{t(total <= 8 ? 'assess.diabetes.advice.intermediateLow' : 'assess.diabetes.advice.intermediateHigh')}</p>
          {details(<Lines k="assess.diabetes.advice.intermediateDetails" ordered />)}
        </>
      );
    default:
      return <Lines k="assess.diabetes.advice.high" />;
  }
}

export const diabetes = defineAssessment<DiabetesForm>({
  key: 'diabetes',
  icon: 'droplet',
  defaultForm,
  questions: QUESTIONS,
  profileFields: ['age', 'gender', 'smoking'],
  numberFields: [
    {
      field: 'waistMeasurement',
      icon: 'ruler',
      range: { min: 40, max: 200, unit: 'cm' },
      measure: 'length',
      example: 90,
    },
  ],
  maxScore: 38, // 8 age + 3 male + 2 descent + 2 birthplace + 3 + 6 + 2 + 2 smoking + 1 + 2 + 7 waist
  // Adds up age, sex, smoking, the answers and waist size
  computeTotal: (f, profile) =>
    agePoints(profile.age) +
    (profile.gender === 'male' ? 3 : 0) +
    (profile.smokingStatus === 'current' ? 2 : 0) +
    sumTilePoints(QUESTIONS, f, profile) +
    waistPoints(f, profile),
  tiers: [
    { key: 'low', max: 5, gaugeTier: 'low' },
    { key: 'intermediate', max: 11, gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: DiabetesAdvice,
  // Picks tips that match the answers
  tips: (f, profile) => [
    ...(f.physicalactivity === 'no' ? ['activity'] : []),
    ...(f.vegfruit === 'noteveryday' ? ['vegfruit'] : []),
    ...(waistPoints(f, profile) > 0 ? ['waist'] : []),
    ...(f.historywithdiabetes === 'yes' ? ['family'] : []),
    ...(f.glucosehistory === 'yes' ? ['glucose'] : []),
  ],
  recheckDays: 365,
  hasFootnote: true,
});
