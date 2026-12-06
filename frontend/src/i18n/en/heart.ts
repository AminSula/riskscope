// English texts for the heart attack risk check.
export const heart = {
  name: 'Heart attack risk',
  description: 'A quick look at common heart risk factors.',
  heading: 'Heart attack risk assessment',
  intro: 'Based on common risk factors. For education only, not medical advice.',
  resultTitle: 'Your heart attack risk',
  questions: {
    family: { prompt: 'Has a parent or sibling had a heart attack before age 60?', options: { no: 'No', yes: 'Yes' } },
    bp: { prompt: 'Are you taking medication for high blood pressure?', options: { no: 'No', yes: 'Yes' } },
    chol: {
      prompt: 'Have you ever been told you have high cholesterol, or do you take statins?',
      options: { no: 'No', yes: 'Yes' },
    },
    activity: {
      prompt: 'Are you moderately or very active for at least 30 minutes, 3 or more times a week?',
      options: { yes: 'Yes, regularly active', no: 'No, little or no regular activity' },
    },
    diabetes: {
      prompt: 'Have you ever been diagnosed with type 1 or type 2 diabetes?',
      options: { no: 'No', yes: 'Yes' },
    },
    diet: {
      prompt: 'Do you eat at least five portions of fruit and vegetables a day?',
      options: { yes: 'Yes, 5 or more portions', no: 'No, fewer than 5 portions' },
    },
  },
  tiers: { low: 'Low risk', moderate: 'Moderate risk', high: 'High risk' },
  advice: {
    low: 'Your habits and family history look great for your heart.',
    lowDetails: 'Keep it up: 150 minutes of exercise a week and plenty of whole foods.',
    moderate: 'Moderate: one or two things need attention.',
    moderateActivity:
      'Inactive? Start with brisk walks 3–5 times a week. Already active? Add strength training twice a week.',
    moderateDiet: 'Eat 5 portions of fruit and vegetables a day, more whole grains, less fat and sugar.',
    moderateMeds: 'Keep taking your blood pressure or cholesterol medicine as prescribed.',
    moderateSmoking: 'Smoking? Get support to quit. It is the biggest single step.',
    moderateUnderweight: 'Your BMI is below healthy (18.5–24.9). Ask your doctor about healthy weight gain.',
    moderateHealthyWeight: 'Your BMI is healthy (18.5–24.9). Keep it there.',
    moderateOverweight: 'Set small, lasting weight goals: balanced meals and more activity.',
    high: 'Several risk factors add up. Talk to your doctor.',
    veryHigh: 'High risk: see a doctor soon for a check-up and a plan.',
  },
  tips: {
    activity: 'Walk 10 minutes after meals. It adds up fast.',
    diet: 'Half your plate vegetables. Olive oil, nuts and fish over butter and red meat.',
    meds: 'Take your heart medicine every day, even when you feel fine.',
    diabetes: 'Keeping blood sugar in range protects your heart.',
    family: 'Heart disease runs in your family: check blood pressure and cholesterol yearly.',
  },
};
