// English texts for the hypertension risk check.
export const hypertension = {
  name: 'Hypertension risk',
  description: 'Your risk of high blood pressure.',
  heading: 'Hypertension risk assessment',
  intro: 'Your risk factors for high blood pressure. For education only.',
  resultTitle: 'Your risk of high blood pressure',
  questions: {
    family: {
      prompt: 'Do your parents or siblings have high blood pressure?',
      options: {
        none: 'No known family history',
        one: 'One parent or sibling',
        multiple: 'Both parents or several relatives',
      },
    },
    sodium: {
      prompt: 'How often do you add salt to meals or eat processed food?',
      options: { rare: 'Rarely or never', sometimes: 'Sometimes (3–4 times a week)', regular: 'Regularly' },
    },
    activity: {
      prompt: 'Are you moderately active for 30 minutes, 5 or more times a week?',
      options: { yes: 'Yes', no: 'No' },
    },
    alcohol: {
      prompt: 'How often do you drink alcohol?',
      options: {
        rare: 'Rarely or never',
        occasion: 'Occasionally (1–2 a week)',
        regular: 'Regularly (more than 2 a day)',
      },
    },
    stress: {
      prompt: 'Are you often very stressed, or do you sleep less than 6 hours a night?',
      options: { no: 'No', yes: 'Yes' },
    },
  },
  tiers: { low: 'Low risk', moderate: 'Medium risk', high: 'High risk' },
  advice: {
    low: 'Your habits and fixed factors look very good. Your risk is small, but not zero.',
    lowDetails: 'Keep a healthy weight and stay active to keep it low.',
    moderate: 'Several risk factors are present.',
    moderateDetails: [
      'Get your blood pressure checked regularly. More fruit, vegetables and whole grains; much less salty and processed food.',
      'Aim for 150 minutes of brisk walking a week.',
    ],
    moderateWeight: 'Set a realistic goal to lose some weight.',
    high: 'Many risk factors are present. Get your blood pressure checked soon. Less salt and alcohol and more activity make a big difference.',
  },
  tips: {
    sodium: 'Taste before you salt. Bread, cheese and ready meals hide a lot.',
    activity: '30 minutes of brisk walking most days can lower blood pressure by 5–8 points.',
    alcohol: 'At most one drink a day, with alcohol-free days each week.',
    stress: 'Protect your sleep and unwind daily: a walk, deep breaths, friends.',
  },
};
