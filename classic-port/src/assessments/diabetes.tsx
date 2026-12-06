import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import type { UserProfile } from '../models/user-profile';
import { defineAssessment, sumTilePoints } from './define';

type DiabetesForm = {
  birthplace: '' | 'asia' | 'other';
  historywithdiabetes: '' | 'no' | 'yes';
  glucosehistory: '' | 'no' | 'yes';
  bpmedication: '' | 'no' | 'yes';
  vegfruit: '' | 'everyday' | 'noteveryday';
  physicalactivity: '' | 'yes' | 'no';
  waistMeasurement: number | null;
};

const defaultForm: DiabetesForm = {
  birthplace: '',
  historywithdiabetes: '',
  glucosehistory: '',
  bpmedication: '',
  vegfruit: '',
  physicalactivity: '',
  waistMeasurement: null,
};

const QUESTIONS: QuestionDef[] = [
  {
    field: 'birthplace',
    prompt: 'Where were you born?',
    options: [
      { value: 'asia', label: 'Asia (including Indian sub-continent), Middle East, North Africa, Southern Europe', points: 2 },
      { value: 'other', label: 'Other', points: 0 },
    ],
  },
  {
    field: 'historywithdiabetes',
    prompt: 'Have any close family members (parents or siblings) been diagnosed with diabetes?',
    icon: 'family',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 3 },
    ],
  },
  {
    field: 'glucosehistory',
    prompt: 'Have you ever been told you had high blood glucose (for example during an exam, illness or pregnancy)?',
    icon: 'droplet',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 6 },
    ],
  },
  {
    field: 'bpmedication',
    prompt: 'Are you currently on medication for high blood pressure?',
    icon: 'heart-pulse',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 2 },
    ],
  },
  {
    field: 'vegfruit',
    prompt: 'How frequently do you eat vegetables or fresh fruit?',
    icon: 'apple',
    options: [
      { value: 'everyday', label: 'Every day', points: 0 },
      { value: 'noteveryday', label: 'Not every day', points: 1 },
    ],
  },
  {
    field: 'physicalactivity',
    prompt: 'On average, do you complete at least 2.5 hours of physical activity each week (for example 30 minutes 5 or more days)?',
    icon: 'activity',
    options: [
      { value: 'yes', label: 'Yes', points: 0 },
      { value: 'no', label: 'No', points: 2 },
    ],
  },
];

function agePoints(age: number | null): number {
  const a = age ?? 0;
  if (a < 35) return 0;
  if (a <= 44) return 2;
  if (a <= 54) return 4;
  if (a <= 64) return 6;
  return 8;
}

function waistPoints(f: DiabetesForm, profile: UserProfile): number {
  const waist = f.waistMeasurement ?? 0;
  const asian = f.birthplace === 'asia';
  if (profile.gender === 'male') return asian ? (waist < 90 ? 0 : waist <= 100 ? 4 : 7) : waist < 102 ? 0 : waist <= 110 ? 4 : 7;
  if (profile.gender === 'female') return asian ? (waist < 80 ? 0 : waist <= 90 ? 4 : 7) : waist < 88 ? 0 : waist <= 100 ? 4 : 7;
  return 0;
}

function DiabetesAdvice({ tierKey, total, details }: AdviceProps<DiabetesForm>) {
  switch (tierKey) {
    case 'low':
      return (
        <ul>
          <li>
            You are at a low risk of developing Type 2 Diabetes within the next 5 years (approximately 1 person in every 100).
          </li>
          <li>Maintenance and sustained healthy habits are recommended.</li>
        </ul>
      );
    case 'intermediate':
      return (
        <>
          <div>
            You are at an intermediate risk of developing Type 2 Diabetes within the next 5 years
            {total <= 8 ? ' (approximately 1 in 50)' : ' (approximately 1 in 30)'}.
          </div>
          {details(
            <ol>
              <li>
                Print out your score (or the assessment details) and take it to your General Practitioner or relevant healthcare
                professional.
              </li>
              <li>
                This is the ideal time for preventive intervention; your doctor can help confirm the risk and recommend appropriate
                blood tests.
              </li>
            </ol>,
          )}
        </>
      );
    default:
      return (
        <ul>
          <li>
            Risk Interpretation: You are at a high risk of developing Type 2 Diabetes within the next 5 years, or you may have
            undiagnosed Type 2 Diabetes (ranging from approximately 1 in 14 for a score of 12-15, to 1 in 3 for a score of 20+).
          </li>
          <li>Immediate medical evaluation is necessary.</li>
        </ul>
      );
  }
}

export const diabetes = defineAssessment<DiabetesForm>({
  key: 'diabetes',
  name: 'Diabetes',
  emoji: '🩸',
  description: 'A 5-year screening score for type 2 diabetes risk.',
  colorVar: 'var(--moderate-soft)',
  heading: 'Diabetes risk questionnaire',
  intro: 'A short screening questionnaire estimating your risk of developing type 2 diabetes over the next 5 years.',
  resultTitle: 'Result',
  defaultForm,
  questions: QUESTIONS,
  profileFields: ['age', 'gender', 'smoking'],
  numberFields: [
    {
      field: 'waistMeasurement',
      prompt: 'What is your waist measurement in centimetres?',
      helper: 'Measure your waist below the ribs (around the navel) while standing.',
      icon: 'ruler',
      placeholder: 'Waist (cm)',
      range: { min: 40, max: 200, unit: 'cm' },
    },
  ],
  maxScore: 36,
  computeTotal: (f, profile) =>
    agePoints(profile.age) +
    (profile.gender === 'male' ? 3 : 0) +
    (profile.smokingStatus === 'current' ? 2 : 0) +
    sumTilePoints(QUESTIONS, f) +
    waistPoints(f, profile),
  tiers: [
    { key: 'low', max: 5, label: 'Low Risk', gaugeTier: 'low' },
    { key: 'intermediate', max: 11, label: 'Intermediate Risk', gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, label: 'High Risk', gaugeTier: 'high' },
  ],
  Advice: DiabetesAdvice,
  footnote: 'The overall score may overestimate the risk of diabetes in those aged less than 25 years.',
});
