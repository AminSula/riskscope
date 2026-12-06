// English texts for the diabetes check (AUSDRISK).
export const diabetes = {
  name: 'Diabetes',
  description: 'Your 5-year type 2 diabetes risk.',
  heading: 'Diabetes risk questionnaire',
  intro: 'Your risk of type 2 diabetes in the next 5 years.',
  resultTitle: 'Your diabetes risk',
  footnote:
    'The overall score may overestimate the risk of diabetes in those aged less than 25 years. For the waist, “Yes” to the descent question uses the lower cut-offs.',
  questions: {
    descent: {
      prompt: 'Are you of Aboriginal, Torres Strait Islander, Pacific Islander or Maori descent?',
      options: { no: 'No', yes: 'Yes' },
    },
    birthplace: {
      prompt: 'Where were you born?',
      options: {
        asia: 'Asia (including the Indian sub-continent)',
        'mena-se': 'Middle East, North Africa or Southern Europe',
        other: 'Somewhere else',
      },
    },
    historywithdiabetes: {
      prompt: 'Have any close family members (parents or siblings) been diagnosed with diabetes?',
      options: { no: 'No', yes: 'Yes' },
    },
    glucosehistory: {
      prompt: 'Have you ever been told you had high blood glucose (for example during a health check or an illness)?',
      prompt_female:
        'Have you ever been told you had high blood glucose (for example during a health check, an illness or pregnancy)?',
      options: { no: 'No', yes: 'Yes' },
    },
    bpmedication: {
      prompt: 'Are you currently on medication for high blood pressure?',
      options: { no: 'No', yes: 'Yes' },
    },
    vegfruit: {
      prompt: 'How often do you eat vegetables or fresh fruit?',
      options: { everyday: 'Every day', noteveryday: 'Not every day' },
    },
    physicalactivity: {
      prompt:
        'On average, do you do at least 2.5 hours of physical activity a week (for example 30 minutes on 5 days)?',
      options: { yes: 'Yes', no: 'No' },
    },
  },
  numbers: {
    waistMeasurement: {
      prompt: 'What is your waist measurement?',
      helper: 'Measure your waist below the ribs (around the navel) while standing.',
    },
  },
  tiers: { low: 'Low risk', intermediate: 'Intermediate risk', high: 'High risk' },
  advice: {
    low: ['Low risk: about 1 in 100 over 5 years.', 'Keep up your healthy habits.'],
    intermediateLow: 'Intermediate risk: about 1 in 50 over 5 years.',
    intermediateHigh: 'Intermediate risk: about 1 in 30 over 5 years.',
    intermediateDetails: [
      'Show this result to your doctor.',
      'Now is the best time to act: a simple blood test can confirm it.',
    ],
    high: [
      'High risk: from 1 in 14 up to 1 in 3 over 5 years. You may already have diabetes without knowing.',
      'See a doctor soon for a blood test.',
    ],
  },
  tips: {
    activity: "Walk briskly 30 min most days. It helps even if your weight doesn't change.",
    vegfruit: 'Add vegetables or fruit to every meal. Frozen counts too.',
    waist: 'Losing just 5% of your weight lowers your risk a lot.',
    family: 'Diabetes runs in your family: get a blood sugar test every 1–2 years.',
    glucose: "You've had high blood sugar before: ask about a follow-up test.",
  },
};
