// English texts for the seasonal allergy (hay fever) check.
export const allergy = {
  name: 'Seasonal allergies',
  description: 'How much hay fever affects you.',
  heading: 'Seasonal allergy check',
  intro: 'Rate your symptoms in your worst season. For education only.',
  resultTitle: 'Your allergy severity',
  questions: {
    sneezing: {
      prompt: 'How bad is your sneezing?',
      options: { none: 'None', mild: 'Mild', moderate: 'Moderate, bothers me', severe: 'Severe, in long fits' },
    },
    nose: {
      prompt: 'How bad is your runny or blocked nose?',
      options: {
        none: 'None',
        mild: 'Mild',
        moderate: 'Moderate, bothers me',
        severe: 'Severe, I breathe through my mouth',
      },
    },
    eyes: {
      prompt: 'How bad are your itchy or watery eyes?',
      options: {
        none: 'None',
        mild: 'Mild',
        moderate: 'Moderate, bothers me',
        severe: 'Severe, swollen or very itchy',
      },
    },
    days: {
      prompt: 'In your allergy season, on how many days a week do you have symptoms?',
      options: { few: 'Fewer than 4 days', most: '4 days or more' },
    },
    weeks: {
      prompt: 'And for how many weeks in a row does that last?',
      options: { few: 'Fewer than 4 weeks', many: '4 weeks or more' },
    },
    sleep: { prompt: 'Do your symptoms disturb your sleep?', options: { no: 'No', yes: 'Yes' } },
    daily: {
      prompt: 'Do they get in the way of work, school, sport or other daily activities?',
      options: { no: 'No', yes: 'Yes' },
    },
    chest: {
      prompt: 'When symptoms are bad, do you also wheeze, cough or feel tight in the chest?',
      options: { no: 'No', yes: 'Yes' },
    },
    meds: {
      prompt: 'Do you take allergy medicine (antihistamine tablets or a nose spray)?',
      options: { no: 'No', yes: 'Yes' },
    },
    medsHelp: {
      prompt: 'Does the medicine keep your symptoms under control?',
      options: { well: 'Yes, well', partly: 'Only partly', no: 'No' },
    },
  },
  tiers: { mild: 'Mild', moderate: 'Moderate', severe: 'Severe' },
  advice: {
    mild: 'Mild. Simple steps and pharmacy medicine are usually enough.',
    mildDetails: [
      'Check the pollen forecast; close windows on high days.',
      'Take a non-drowsy antihistamine on bad days.',
    ],
    moderate: 'Moderate: it affects your days. Regular treatment in your season helps a lot.',
    moderateDetails: [
      'Start a steroid nose spray 2 weeks before your season, every day.',
      'Add an antihistamine on bad days.',
      "Still bad? Your doctor can test what you're allergic to.",
    ],
    severe: 'Severe. See a doctor: stronger treatments exist, like allergy shots.',
    chestCallout: 'Wheezing or a tight chest can mean asthma. Tell your doctor.',
  },
  tips: {
    pollen: 'High pollen? Close windows, wear sunglasses, dry laundry inside.',
    bedroom: 'Shower and change before bed to keep pollen out.',
    eyes: 'Itchy eyes: rinse with cool water, try antihistamine drops.',
    tryMeds: 'No medicine yet? Ask a pharmacist for a non-drowsy antihistamine.',
    notControlled: 'Medicine not enough? Your doctor can change it.',
    asthma: "Chest symptoms need a doctor's check for asthma.",
  },
};
