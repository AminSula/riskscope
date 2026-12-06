// Albanian texts for the seasonal allergy (hay fever) check.
import type { allergy as En } from '../en/allergy';

export const allergy: typeof En = {
  name: 'Alergjitë sezonale',
  description: 'Sa të prek alergjia sezonale.',
  heading: 'Kontrolli i alergjive sezonale',
  intro: 'Vlerëso simptomat në sezonin tënd më të keq. Vetëm për informim.',
  resultTitle: 'Ashpërsia e alergjisë sate',
  questions: {
    sneezing: {
      prompt: 'Sa i rëndë është teshtitja?',
      options: {
        none: 'Aspak',
        mild: 'E lehtë',
        moderate: 'Mesatare, më shqetëson',
        severe: 'E rëndë, me kriza të gjata',
      },
    },
    nose: {
      prompt: 'Sa e rëndë është rrjedhja ose zënia e hundës?',
      options: {
        none: 'Aspak',
        mild: 'E lehtë',
        moderate: 'Mesatare, më shqetëson',
        severe: 'E rëndë, marr frymë me gojë',
      },
    },
    eyes: {
      prompt: 'Sa të rënda janë kruajtja ose lotimi i syve?',
      options: {
        none: 'Aspak',
        mild: 'E lehtë',
        moderate: 'Mesatare, më shqetëson',
        severe: 'E rëndë, sy të fryrë ose që kruhen shumë',
      },
    },
    days: {
      prompt: 'Gjatë sezonit të alergjisë, sa ditë në javë ke simptoma?',
      options: { few: 'Më pak se 4 ditë', most: '4 ditë ose më shumë' },
    },
    weeks: {
      prompt: 'Dhe për sa javë rresht zgjat kjo?',
      options: { few: 'Më pak se 4 javë', many: '4 javë ose më shumë' },
    },
    sleep: { prompt: 'A ta prishin gjumin simptomat?', options: { no: 'Jo', yes: 'Po' } },
    daily: {
      prompt: 'A të pengojnë në punë, shkollë, sport ose aktivitete të tjera të përditshme?',
      options: { no: 'Jo', yes: 'Po' },
    },
    chest: {
      prompt: 'Kur simptomat janë të rënda, a ke edhe fishkëllimë, kollë ose shtrëngim në gjoks?',
      options: { no: 'Jo', yes: 'Po' },
    },
    meds: {
      prompt: 'A merr ilaçe për alergjinë (tableta antihistaminike ose spërkatës hundësh)?',
      options: { no: 'Jo', yes: 'Po' },
    },
    medsHelp: {
      prompt: 'A i mbajnë ilaçet simptomat nën kontroll?',
      options: { well: 'Po, mirë', partly: 'Vetëm pjesërisht', no: 'Jo' },
    },
  },
  tiers: { mild: 'E lehtë', moderate: 'Mesatare', severe: 'E rëndë' },
  advice: {
    mild: 'E lehtë. Zakonisht mjaftojnë hapa të thjeshtë dhe ilaçe nga farmacia.',
    mildDetails: [
      'Shiko parashikimin e polenit; mbyll dritaret ditët me shumë polen.',
      'Merr një antihistaminik pa përgjumje ditët e këqija.',
    ],
    moderate: 'Mesatare: të prek ditët. Trajtimi i rregullt në sezon ndihmon shumë.',
    moderateDetails: [
      'Fillo një spërkatës steroid për hundën 2 javë para sezonit, çdo ditë.',
      'Shto një antihistaminik ditët e këqija.',
      'Ende keq? Mjeku mund të testojë se nga je alergjik.',
    ],
    severe: 'E rëndë. Shko te mjeku: ka trajtime më të forta, si vaksinat për alergji.',
    chestCallout: 'Fishkëllima ose shtrëngimi në gjoks mund të jetë astmë. Tregoja mjekut.',
  },
  tips: {
    pollen: 'Shumë polen? Mbyll dritaret, vish syze dielli, thaji rrobat brenda.',
    bedroom: 'Bëj dush dhe ndërro rrobat para gjumit, që poleni të mos hyjë në shtrat.',
    eyes: 'Sy që kruhen: shpëlaji me ujë të ftohtë, provo pika antihistaminike.',
    tryMeds: 'Pa ilaçe ende? Pyet farmacistin për një antihistaminik pa përgjumje.',
    notControlled: 'Ilaçet nuk mjaftojnë? Mjeku mund t’i ndryshojë.',
    asthma: 'Simptomat në gjoks duhen kontrolluar nga mjeku për astmë.',
  },
};
