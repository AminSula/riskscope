import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { bmiOf } from '../models/user-profile';
import { defineAssessment, sumTilePoints } from './define';

type HypertensionForm = {
  family: '' | 'none' | 'one' | 'multiple';
  sodium: '' | 'rare' | 'sometimes' | 'regular';
  activity: '' | 'yes' | 'no';
  alcohol: '' | 'rare' | 'occasion' | 'regular';
  stress: '' | 'no' | 'yes';
};

const defaultForm: HypertensionForm = { family: '', sodium: '', activity: '', alcohol: '', stress: '' };

const QUESTIONS: QuestionDef[] = [
  {
    field: 'family',
    prompt: 'Do your parents or siblings have a history of high blood pressure?',
    icon: 'family',
    options: [
      { value: 'none', label: 'No known family history', points: 0 },
      { value: 'one', label: 'One first-degree relative', points: 4 },
      { value: 'multiple', label: 'Both parents or multiple relatives', points: 7 },
    ],
  },
  {
    field: 'sodium',
    prompt: 'How often do you add salt to meals or eat processed foods?',
    icon: 'salt',
    options: [
      { value: 'rare', label: 'Rarely/never', points: 0 },
      { value: 'sometimes', label: 'Sometimes (3-4x/week)', points: 3 },
      { value: 'regular', label: 'Regularly/add processed foods', points: 6 },
    ],
  },
  {
    field: 'activity',
    prompt: 'Do you engage in moderate physical activity 30 minutes, 5+ times/week?',
    icon: 'activity',
    options: [
      { value: 'yes', label: 'Yes', points: 0 },
      { value: 'no', label: 'No', points: 5 },
    ],
  },
  {
    field: 'alcohol',
    prompt: 'How often do you consume alcoholic beverages?',
    icon: 'wine',
    options: [
      { value: 'rare', label: 'Rarely/never', points: 0 },
      { value: 'occasion', label: 'Occasionally (1-2/week)', points: 2 },
      { value: 'regular', label: 'Regularly (>2/day)', points: 4 },
    ],
  },
  {
    field: 'stress',
    prompt: 'Do you regularly experience high stress or get less than 6 hours sleep/night?',
    icon: 'moon',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 3 },
    ],
  },
];

function agePoints(age: number | null): number {
  const a = age ?? 0;
  if (a < 40) return 0;
  if (a <= 55) return 3;
  if (a <= 69) return 6;
  return 10;
}

function bmiPoints(bmi: number): number {
  if (!bmi || bmi < 25) return 0;
  if (bmi < 30) return 3;
  return 6;
}

function HypertensionAdvice({ tierKey, profile, details }: AdviceProps<HypertensionForm>) {
  const bmi = bmiOf(profile);
  switch (tierKey) {
    case 'low':
      return (
        <>
          <div>
            Your current lifestyle and non-modifiable factors (age, genetics) are highly favorable. Your risk for developing hypertension
            is minimal, but not zero.
          </div>
          {details(
            <div>
              Protect your current low-risk status for the long term. Continue your positive habits, especially maintaining a healthy
              body weight (and your current physical activity level). Cardiovascular health is a lifelong effort.
            </div>,
          )}
        </>
      );
    case 'moderate':
      return (
        <>
          <div>Several risk factors are present.</div>
          {details(
            <ol>
              <li>
                You should discuss regular blood pressure checks with your physician: consume more fruits, vegetables, and whole
                grains, and significantly reduce processed meats, salty snacks, and fast food. This is the single most impactful diet
                change for BP.
              </li>
              <li>Aim for at least 150 minutes of moderate aerobic activity (like brisk walking) per week.</li>
              {bmi >= 25 && <li>Set a sustainable goal to reduce your weight.</li>}
            </ol>,
          )}
        </>
      );
    default:
      // FIX vs Angular: this branch showed copy-pasted text from the cold assessor
      // ("potentially the flu or a bad cold").
      return (
        <div>
          Many significant risk factors for high blood pressure are present. Please arrange a blood pressure check with your doctor
          soon — early detection and lifestyle changes (less salt and alcohol, more activity, healthy weight) make a big difference.
        </div>
      );
  }
}

export const hypertension = defineAssessment<HypertensionForm>({
  key: 'hypertension',
  name: 'Hypertension Risk',
  emoji: '🫀',
  description: 'Estimate your risk of developing high blood pressure.',
  colorVar: 'var(--accent-soft)',
  heading: 'Hypertension Risk Assessment',
  intro: 'Evaluate your risk factors for developing High Blood Pressure (Hypertension). Disclaimer: educational use only.',
  resultTitle: 'Risk of developing hypertension',
  defaultForm,
  questions: QUESTIONS,
  profileFields: ['age', 'weight-height'],
  maxScore: 41,
  computeTotal: (f, profile) => agePoints(profile.age) + bmiPoints(bmiOf(profile)) + sumTilePoints(QUESTIONS, f),
  tiers: [
    { key: 'low', max: 10, label: 'Low Risk', gaugeTier: 'low' },
    { key: 'moderate', max: 20, label: 'Medium Risk', gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, label: 'High Risk', gaugeTier: 'high' },
  ],
  Advice: HypertensionAdvice,
});
