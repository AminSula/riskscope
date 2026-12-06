import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { bmiOf } from '../models/user-profile';
import { defineAssessment, sumTilePoints } from './define';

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
  {
    field: 'family',
    prompt: 'Has a parent or sibling had a heart attack before age 60?',
    icon: 'family',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 4 },
    ],
  },
  {
    field: 'bp',
    prompt: 'Are you currently taking medication for high blood pressure?',
    icon: 'heart-pulse',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 3 },
    ],
  },
  {
    field: 'chol',
    prompt: 'Have you ever been told you have high cholesterol, or are you taking statins?',
    icon: 'droplet',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 3 },
    ],
  },
  {
    field: 'activity',
    prompt: 'Do you engage in moderate or vigorous physical activity for at least 30 minutes, 3+ times/week?',
    icon: 'activity',
    options: [
      { value: 'yes', label: 'Yes, regularly active', points: 0 },
      { value: 'no', label: 'No, little to no regular activity', points: 2 },
    ],
  },
  {
    field: 'diabetes',
    prompt: 'Have you ever been diagnosed with Type 1 or Type 2 Diabetes?',
    icon: 'droplet',
    options: [
      { value: 'no', label: 'No', points: 0 },
      { value: 'yes', label: 'Yes', points: 5 },
    ],
  },
  {
    field: 'diet',
    prompt: 'Do you eat at least five servings of fruits and vegetables daily?',
    icon: 'apple',
    options: [
      { value: 'yes', label: 'Yes, 5 or more servings', points: 0 },
      { value: 'no', label: 'No, less than 5 servings', points: 2 },
    ],
  },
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
  const bmi = bmiOf(profile);
  const smokesOrRecentQuit = profile.smokingStatus === 'current' || profile.smokingStatus === 'quit-recent';

  // FIX vs Angular: the template re-implemented the tier thresholds (total <= 5, > 5 && <= 10, ...)
  // instead of using the tier, so changing a tier's max in the config wouldn't move the advice.
  // Now it switches on tierKey, like the other assessments.
  switch (tierKey) {
    case 'low':
      return (
        <>
          <div>
            Your current lifestyle and family history indicate a very favorable risk profile. You are likely taking excellent care of
            your cardiovascular health.
          </div>
          {details(
            <div>
              Maintain Excellent Habits: Continue your regular physical activity (aim for at least 150 minutes of moderate-intensity
              cardio per week). Keep your diet rich in whole foods, fruits, and vegetables.
            </div>,
          )}
        </>
      );
    case 'moderate':
      return (
        <>
          {/* FIX vs Angular: this tier is labelled "Moderate Risk" but the text said "Your risk is low". */}
          <div>Your risk is moderate — you have one or two factors that warrant attention.</div>
          {details(
            // Angular: <li *ngIf="..."> → {condition && <li>...</li>}
            <ol>
              <li>
                Enhance Physical Activity: If you are inactive, start with a brisk walk 3-5 times a week. If you are already active,
                consider adding two days of resistance training.
              </li>
              {form.diet === 'no' && (
                <li>
                  Dietary Review (The "5-a-Day" Rule): You scored points for diet — commit to getting at least five servings of fruits
                  and vegetables daily. Focus on incorporating more whole grains and lean proteins while reducing saturated fats and
                  simple sugars.
                </li>
              )}
              {(form.bp === 'yes' || form.chol === 'yes') && (
                <li>
                  Manage Known Factors: You indicated medication for blood pressure or cholesterol — adhere strictly to the prescribed
                  regimen.
                </li>
              )}
              {smokesOrRecentQuit && (
                <li>If you recently quit smoking or currently smoke, stay vigilant and use support resources to prevent relapse.</li>
              )}
              {/* FIX vs Angular: a BMI under 18.5 was told to "maintain your healthy BMI range". */}
              {bmi > 0 && bmi < 18.5 && (
                <li>Your BMI is below the healthy range (18.5 to 24.9) — consider talking to your doctor about healthy weight gain.</li>
              )}
              {bmi >= 18.5 && bmi < 25 && <li>Maintain your healthy BMI range (between 18.5 and 24.9).</li>}
              {bmi >= 25 && <li>Set small, sustainable goals for weight management through a balanced diet and increased activity.</li>}
            </ol>,
          )}
        </>
      );
    default:
      return total <= 15 ? (
        <div>
          You have multiple risk factors. While you may have controlled some factors, the cumulative risk is increasing. Consultation
          is the best thing you should do.
        </div>
      ) : (
        <div>High risk — consider prompt medical evaluation and targeted interventions.</div>
      );
  }
}

export const heart = defineAssessment<HeartForm>({
  key: 'heart',
  name: 'Heart Attack Risk',
  emoji: '❤️',
  description: 'A quick check on common cardiovascular risk factors.',
  colorVar: 'var(--high-soft)',
  heading: 'Heart Attack Risk Assessment',
  intro:
    'A quick, non-medical questionnaire based on common risk factors. Disclaimer: This is for educational use only and is NOT a substitute for professional medical advice.',
  resultTitle: 'Your Heart Attack Risk Score',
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
    { key: 'low', max: 5, label: 'Low Risk', gaugeTier: 'low' },
    { key: 'moderate', max: 10, label: 'Moderate Risk', gaugeTier: 'moderate' },
    { key: 'high', max: Infinity, label: 'High Risk', gaugeTier: 'high' },
  ],
  Advice: HeartAdvice,
});
