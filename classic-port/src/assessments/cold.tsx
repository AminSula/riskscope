import type { AdviceProps } from '../models/assessment';
import type { QuestionDef } from '../models/question';
import { defineAssessment, sumTilePoints } from './define';

type ColdForm = {
  duration: '' | 'under2' | '3-7' | '8-14';
  nasal: '' | 'mild' | 'moderate' | 'severe';
  cough: '' | 'mild' | 'moderate' | 'severe';
  fatigue: '' | 'mild' | 'moderate' | 'severe';
  fever: '' | 'none' | 'low' | 'high';
};

const defaultForm: ColdForm = { duration: '', nasal: '', cough: '', fatigue: '', fever: '' };

const QUESTIONS: QuestionDef[] = [
  {
    field: 'duration',
    prompt: 'How long have you had noticeable symptoms?',
    icon: 'clock',
    options: [
      { value: 'under2', label: 'Less than 2 days (Onset)', points: 0 },
      { value: '3-7', label: '3 - 7 days (Peak Symptom Stage)', points: 3 },
      { value: '8-14', label: '8 - 14 days (Recovery/Lingering)', points: 1 },
    ],
  },
  {
    field: 'nasal',
    prompt: 'How severe are your nasal symptoms?',
    options: [
      { value: 'mild', label: 'Mild congestion, manageable', points: 0 },
      { value: 'moderate', label: 'Moderate congestion, interferes with sleep/talking', points: 2 },
      { value: 'severe', label: 'Severe blockage/constant dripping, requires constant attention', points: 4 },
    ],
  },
  {
    field: 'cough',
    prompt: 'How severe is your cough or sore throat?',
    icon: 'lungs',
    options: [
      { value: 'mild', label: 'Mild scratchiness, occasional, non-productive cough', points: 0 },
      { value: 'moderate', label: 'Moderate soreness/pain, frequent coughing fits', points: 2 },
      { value: 'severe', label: 'Severe pain when swallowing, constant/deep chesty cough', points: 5 },
    ],
  },
  {
    field: 'fatigue',
    prompt: 'How much do fatigue and body aches affect you?',
    icon: 'moon',
    options: [
      { value: 'mild', label: 'Slightly tired, but can manage daily tasks', points: 0 },
      { value: 'moderate', label: 'Moderate fatigue, struggle to concentrate or work', points: 3 },
      { value: 'severe', label: 'Severe exhaustion, debilitating body aches, unable to leave bed', points: 6 },
    ],
  },
  {
    field: 'fever',
    prompt: 'Have you had a fever?',
    icon: 'thermometer',
    options: [
      { value: 'none', label: 'No fever, or temperature below 100°F (37.8°C)', points: 0 },
      { value: 'low', label: 'Low-grade fever (100°F - 102°F)', points: 3 },
      { value: 'high', label: 'Moderate/High fever (Over 102°F)', points: 5 },
    ],
  },
];

// Angular: the [ngSwitch]="engine.tierKey()" block in cold-severity.component.html.
function ColdAdvice({ tierKey, details }: AdviceProps<ColdForm>) {
  switch (tierKey) {
    case 'mild':
      return (
        <>
          <div>
            Your symptoms are light, localized, or you are nearing the very end of your illness. You have likely passed the peak
            contagiousness period.
          </div>
          {details(
            <ol>
              <li>
                Hydration Focus: Drink plenty of fluids — aim for water, herbal tea (chamomile, ginger), or clear broths. Avoid
                excessive caffeine and alcohol, which can be dehydrating.
              </li>
              <li>
                Rest and Sleep Hygiene: Continue to get 7-9 hours of quality sleep. Do not push yourself with strenuous activity. Take
                an extra half-hour in bed if needed.
              </li>
              <li>
                Symptom Relief: Use saline nasal spray 2-3 times a day to keep nasal passages moist. A single dose of a mild pain
                reliever (like acetaminophen or ibuprofen) can be used for minor headache or body ache.
              </li>
              <li>Preventing Spread: Maintain good hand hygiene. Continue to cough/sneeze into your elbow or a tissue.</li>
            </ol>,
          )}
        </>
      );
    case 'moderate':
      return (
        <>
          <div>You are most likely in the peak symptom stage. Symptoms are disruptive, but manageable at home.</div>
          {details(
            <ol>
              <li>
                Prioritize Bed Rest: Stay home from work/school if possible. If you must work, keep it light and remote. Elevate your
                head with an extra pillow when sleeping to help drain sinuses and ease coughing.
              </li>
              <li>Over-the-Counter (OTC) Management: Use acetaminophen or ibuprofen as needed to control body aches and low-grade fever.</li>
              <li>
                Moist Air Therapy: Use a cool-mist humidifier in your bedroom, making sure to clean it daily. Take hot, steamy showers
                2-3 times a day.
              </li>
              <li>
                Monitoring: Keep a basic log of your temperature and pain levels. If symptoms dramatically worsen or you spike a high
                fever, seek higher-level care.
              </li>
            </ol>,
          )}
        </>
      );
    default:
      return (
        <div>
          Interpretation: The severity suggests a significant systemic illness (potentially the flu or a bad cold) that is heavily
          impacting your body. Please seek professional help immediately.
        </div>
      );
  }
}

export const cold = defineAssessment<ColdForm>({
  key: 'cold',
  name: 'Cold Severity Assessor',
  emoji: '🤧',
  description: 'Gauge how bad your current cold is and what to expect next.',
  colorVar: 'var(--low-soft)',
  heading: 'Cold Severity Assessor',
  intro:
    'How bad is your current cold? Estimate symptom severity and expected recovery time. If you have difficulty breathing, chest pain, or fever over 103°F (39.4°C), seek immediate medical attention.',
  resultTitle: 'Cold Severity Score',
  defaultForm,
  questions: QUESTIONS,
  profileFields: [],
  maxScore: 23,
  computeTotal: (f) => sumTilePoints(QUESTIONS, f),
  tiers: [
    { key: 'mild', max: 5, label: 'Mild Cold / End Stage', gaugeTier: 'low' },
    { key: 'moderate', max: 12, label: 'Moderate Cold', gaugeTier: 'moderate' },
    { key: 'severe', max: Infinity, label: 'Severe Cold / Flu-like', gaugeTier: 'high' },
  ],
  Advice: ColdAdvice,
});
