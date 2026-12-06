// Albanian texts for the sleep quality check.
import type { sleep as En } from '../en/sleep';

export const sleep: typeof En = {
  name: 'Cilësia e gjumit',
  description: 'Sa mirë fle dhe çfarë ndihmon.',
  heading: 'Kontrolli i cilësisë së gjumit',
  intro: 'Gjumi yt gjatë muajit të fundit. Vetëm për informim.',
  resultTitle: 'Cilësia e gjumit tënd',
  questions: {
    hours: {
      prompt: 'Sa orë fle zakonisht natën?',
      options: { lt5: 'Më pak se 5', '5-6': '5–6', '7-9': '7–9', gt9: 'Më shumë se 9' },
    },
    latency: {
      prompt: 'Sa kohë të duhet zakonisht për të fjetur?',
      options: {
        lt15: 'Më pak se 15 minuta',
        '15-30': '15–30 minuta',
        '30-60': '30–60 minuta',
        gt60: 'Më shumë se një orë',
      },
    },
    wakings: {
      prompt: 'Sa shpesh zgjohesh natën dhe e ke të vështirë të flesh sërish?',
      options: { rarely: 'Rrallë', weekly: 'Një ose dy herë në javë', most: 'Shumicën e netëve' },
    },
    refreshed: {
      prompt: 'A zgjohesh i çlodhur?',
      options: { usually: 'Zakonisht', sometimes: 'Ndonjëherë', rarely: 'Rrallë' },
    },
    daytime: {
      prompt: 'Sa shpesh të zë gjumi gjatë ditës, për shembull duke lexuar ose duke parë TV?',
      options: { rarely: 'Rrallë', sometimes: 'Ndonjëherë', often: 'Shpesh' },
    },
    schedule: {
      prompt: 'A shkon në shtrat dhe ngrihesh pothuajse në të njëjtën orë çdo ditë, edhe në fundjavë?',
      options: { yes: 'Po', no: 'Jo' },
    },
    screens: {
      prompt: 'A përdor telefon, tablet ose kompjuter në shtrat në orën para gjumit?',
      options: { no: 'Jo', yes: 'Po' },
    },
    caffeine: {
      prompt: 'A pi kafe, çaj, kola ose pije energjike pas orës 14:00?',
      options: { no: 'Jo', yes: 'Po' },
    },
    snoring: {
      prompt: 'A gërhet fort (aq sa dëgjohet nga pas një dere të mbyllur)?',
      options: { no: 'Jo', yes: 'Po', unknown: 'Nuk e di' },
    },
    apnea: {
      prompt: 'A ka vënë re dikush që ndalon së marri frymë, gulçon ose mbytesh gjatë gjumit?',
      options: { no: 'Jo', yes: 'Po' },
    },
  },
  tiers: { good: 'Gjumë i mirë', fair: 'Gjumë mesatar', poor: 'Gjumë i dobët' },
  advice: {
    good: 'Fle mirë. Zakonet e tua po funksionojnë.',
    fair: 'Gjumi mund të jetë më i mirë. Ndryshime të vogla ndihmojnë brenda dy javësh.',
    fairDetails: [
      'Të njëjtat orë gjumi dhe zgjimi çdo ditë, edhe në fundjavë.',
      'Dhomë e errët, e qetë dhe e freskët, pa ekrane në shtrat.',
    ],
    poor: 'Gjumi është i dobët dhe ka të ngjarë të prek ditët. Provo këshillat për dy javë; s’ka përmirësim? Shko te mjeku.',
    poorDetails: [
      'Zgjuar pas 20 minutash? Ngrihu, bëj diçka të qetë, kthehu kur të të flihet.',
      'Pyet mjekun për CBT-I: funksionon më mirë se pilulat për pagjumësinë afatgjatë.',
    ],
    apneaCallout: 'Gërhitja e fortë me pauza në frymëmarrje mund të jetë apnea e gjumit. Shko te mjeku.',
  },
  tips: {
    hours: 'Shumica e të rriturve duan 7–9 orë. Shko në shtrat 15 min më herët çdo javë.',
    schedule: 'Ngrihu në të njëjtën orë çdo ditë, edhe pas një nate të keqe.',
    screens: 'Ekranet larg një orë para gjumit.',
    caffeine: 'Pa kafe pas orës 14:00. Kafeina zgjat 6–8 orë.',
    latency: 'S’fle dot pas 20 min? Ngrihu dhe provo më vonë.',
    daytime: 'Përgjumje gjatë ditës? Mos ngas makinën i lodhur dhe tregoja mjekut.',
    apnea: 'Pauzat në frymëmarrje gjatë gjumit duhen kontrolluar nga mjeku.',
  },
};
