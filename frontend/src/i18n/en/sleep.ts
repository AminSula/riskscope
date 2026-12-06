// English texts for the sleep quality check.
export const sleep = {
  name: 'Sleep quality',
  description: 'How well you sleep, and what helps.',
  heading: 'Sleep quality check',
  intro: 'Your sleep over the last month. For education only.',
  resultTitle: 'Your sleep quality',
  questions: {
    hours: {
      prompt: 'How many hours do you usually sleep a night?',
      options: { lt5: 'Less than 5', '5-6': '5–6', '7-9': '7–9', gt9: 'More than 9' },
    },
    latency: {
      prompt: 'How long does it usually take you to fall asleep?',
      options: {
        lt15: 'Less than 15 minutes',
        '15-30': '15–30 minutes',
        '30-60': '30–60 minutes',
        gt60: 'More than an hour',
      },
    },
    wakings: {
      prompt: 'How often do you wake up at night and struggle to fall asleep again?',
      options: { rarely: 'Rarely', weekly: 'Once or twice a week', most: 'Most nights' },
    },
    refreshed: {
      prompt: 'Do you wake up feeling refreshed?',
      options: { usually: 'Usually', sometimes: 'Sometimes', rarely: 'Rarely' },
    },
    daytime: {
      prompt: 'How often do you feel sleepy during the day, for example dozing off while reading or watching TV?',
      options: { rarely: 'Rarely', sometimes: 'Sometimes', often: 'Often' },
    },
    schedule: {
      prompt: 'Do you go to bed and get up at about the same time every day, weekends too?',
      options: { yes: 'Yes', no: 'No' },
    },
    screens: {
      prompt: 'Do you use a phone, tablet or computer in bed in the hour before sleep?',
      options: { no: 'No', yes: 'Yes' },
    },
    caffeine: {
      prompt: 'Do you have coffee, tea, cola or energy drinks after 2 pm?',
      options: { no: 'No', yes: 'Yes' },
    },
    snoring: {
      prompt: 'Do you snore loudly (loud enough to be heard through a closed door)?',
      options: { no: 'No', yes: 'Yes', unknown: "I don't know" },
    },
    apnea: {
      prompt: 'Has anyone noticed you stop breathing, gasp or choke while you sleep?',
      options: { no: 'No', yes: 'Yes' },
    },
  },
  tiers: { good: 'Good sleep', fair: 'Fair sleep', poor: 'Poor sleep' },
  advice: {
    good: 'You sleep well. Your habits are working.',
    fair: 'Your sleep could be better. Small changes help within two weeks.',
    fairDetails: [
      'Same bed and wake-up times every day, weekends too.',
      'A dark, quiet, cool bedroom, with no screens in bed.',
    ],
    poor: 'Your sleep is poor and likely affects your days. Try the tips for two weeks; no better? See a doctor.',
    poorDetails: [
      'Awake after 20 minutes? Get up, do something calm, return when sleepy.',
      'Ask your doctor about CBT-I: it beats sleeping pills for long-term insomnia.',
    ],
    apneaCallout: 'Loud snoring with breathing pauses can be sleep apnoea. See a doctor.',
  },
  tips: {
    hours: 'Most adults need 7–9 hours. Go to bed 15 min earlier each week.',
    schedule: 'Get up at the same time daily, even after a bad night.',
    screens: 'Screens away an hour before bed.',
    caffeine: 'No coffee after 2 pm. Caffeine lasts 6–8 hours.',
    latency: "Can't sleep after 20 min? Get up and try again later.",
    daytime: "Sleepy in the day? Don't drive tired, and tell your doctor.",
    apnea: "Breathing pauses in sleep need a doctor's check.",
  },
};
