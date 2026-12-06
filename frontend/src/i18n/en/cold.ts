// English texts for the cold severity check.
export const cold = {
  name: 'Cold severity',
  description: 'How bad your cold is and what to expect.',
  heading: 'Cold severity assessor',
  intro:
    'How bad is your cold right now? Trouble breathing, chest pain or a fever over 39.4°C (103°F)? Get medical help now.',
  resultTitle: 'Your cold severity',
  questions: {
    duration: {
      prompt: 'How long have you had noticeable symptoms?',
      options: {
        under2: 'Less than 2 days (onset)',
        '3-7': '3–7 days (peak stage)',
        '8-14': '8–14 days (recovery or lingering)',
        over14: 'More than 14 days',
      },
    },
    nasal: {
      prompt: 'How bad are your nose symptoms?',
      options: {
        mild: 'Mild congestion, manageable',
        moderate: 'Moderate congestion, gets in the way of sleep or talking',
        severe: 'Severe blockage or constant dripping',
      },
    },
    cough: {
      prompt: 'How bad is your cough or sore throat?',
      options: {
        mild: 'Mild scratchiness, an occasional dry cough',
        moderate: 'Moderate soreness, frequent coughing fits',
        severe: 'Severe pain when swallowing, a constant deep chesty cough',
      },
    },
    fatigue: {
      prompt: 'How much do tiredness and body aches affect you?',
      options: {
        mild: 'Slightly tired, but I can manage daily tasks',
        moderate: 'Quite tired, hard to concentrate or work',
        severe: 'Exhausted, strong body aches, I can hardly get out of bed',
      },
    },
    fever: {
      prompt: 'Have you had a fever?',
      options: {
        none: 'No fever, or below 37.8°C (100°F)',
        low: 'Low fever, 37.8–38.9°C (100–102°F)',
        high: 'Moderate or high fever, over 38.9°C (102°F)',
      },
    },
  },
  tiers: { mild: 'Mild cold or end stage', moderate: 'Moderate cold', severe: 'Severe cold or flu-like' },
  advice: {
    mild: 'Light symptoms, or nearly over. The most contagious days have likely passed.',
    mildDetails: [
      'Drink plenty: water, herbal tea or clear soup.',
      'Sleep 7–9 hours; skip hard exercise a few more days.',
      'A saline nose spray helps a blocked nose.',
      'Wash your hands; cough into your elbow.',
    ],
    moderate: 'Likely the peak of your cold. Unpleasant, but fine to manage at home.',
    moderateDetails: [
      'Rest at home if you can. An extra pillow eases coughing.',
      'Paracetamol or ibuprofen ease aches. Follow the dose on the pack.',
      'Moist air helps: a hot shower or a humidifier.',
      'Check your temperature daily. Getting worse? See a doctor.',
    ],
    severe: 'This looks serious, maybe flu. Contact a doctor soon.',
    longCallout: 'Symptoms for over two weeks? See a doctor.',
  },
  tips: {
    fluids: 'Fever dries you out: keep water close and sip often.',
    rest: 'Rest. No exercise until a day after the fever is gone.',
    throat: 'Sore throat: salt water gargles or honey in tea (no honey under age 1).',
    doctor: "Over two weeks? That's more than a cold: see a doctor.",
  },
};
