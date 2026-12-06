// English texts for the migraine check.
export const migraine = {
  name: 'Migraine',
  description: 'Do your headaches look like migraine?',
  heading: 'Migraine check',
  intro:
    'Based on the questions doctors use. A sudden, very bad headache, or one with weakness, confusion or trouble speaking, needs emergency help.',
  resultTitle: 'Your migraine pattern',
  questions: {
    frequency: {
      prompt: 'On how many days a month do you get headaches?',
      options: {
        none: 'Hardly ever',
        '1-3': '1–3 days',
        '4-7': '4–7 days',
        '8-14': '8–14 days',
        '15plus': '15 days or more',
      },
    },
    duration: {
      prompt: 'Without medicine, how long does a bad headache usually last?',
      options: { short: 'Less than 4 hours', medium: '4 hours to 3 days', long: 'More than 3 days' },
    },
    side: { prompt: 'Is the pain often on one side of your head?', options: { no: 'No', yes: 'Yes' } },
    throbbing: { prompt: 'Does the pain pulse or throb?', options: { no: 'No', yes: 'Yes' } },
    nausea: { prompt: 'Do you feel sick (nauseous) during a headache?', options: { no: 'No', yes: 'Yes' } },
    light: { prompt: 'Does light bother you a lot during a headache?', options: { no: 'No', yes: 'Yes' } },
    disability: {
      prompt:
        'In the last 3 months, has a headache stopped you working, studying or doing what you needed to for a day or more?',
      options: { no: 'No', yes: 'Yes' },
    },
    activity: {
      prompt: 'Does everyday activity, like walking or climbing stairs, make the headache worse?',
      options: { no: 'No', yes: 'Yes' },
    },
    aura: {
      prompt: 'Before the headache, do you sometimes see flashing lights or zigzag lines, or feel tingling?',
      options: { no: 'No', yes: 'Yes' },
    },
    painkillers: {
      prompt: 'On how many days a month do you take painkillers for headaches?',
      options: { few: 'Fewer than 10 days', many: '10 days or more' },
    },
  },
  tiers: { unlikely: 'Migraine unlikely', possible: 'Possible migraine', likely: 'Likely migraine' },
  advice: {
    unlikely: "Your headaches don't look much like migraine. Watch for changes.",
    possible: 'Some signs match migraine. A one-month headache diary helps your doctor tell.',
    possibleDetails: [
      'Note each headache: date, how long, what you took, possible trigger.',
      'Regular sleep, meals and water prevent many headaches.',
    ],
    likely: 'Many signs of migraine. Talk to your doctor: good treatments exist.',
    likelyDetails: [
      'Take your painkiller early, while the pain is still mild.',
      '4 or more headache days a month? Ask about prevention.',
    ],
    chronicCallout: "Headaches on 15+ days a month need a doctor's check.",
    overuseCallout: 'Painkillers on 10+ days a month can cause more headaches. Talk to your doctor.',
  },
  tips: {
    diary: 'Keep a headache diary for a month to spot patterns.',
    routine: 'Regular sleep and meals. Skipped meals are a common trigger.',
    dark: 'During an attack: a dark, quiet room and a cold pack.',
    painkillers: 'Painkillers on fewer than 10 days a month.',
    aura: 'Tell your doctor about your aura: it matters for some medicines.',
    prevention: 'Headaches that stop you working? Ask a doctor about prevention.',
  },
};
