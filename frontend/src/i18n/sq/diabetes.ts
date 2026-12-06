// Albanian texts for the diabetes check (AUSDRISK).
import type { diabetes as En } from '../en/diabetes';

export const diabetes: typeof En = {
  name: 'Diabeti',
  description: 'Rreziku yt 5-vjeçar për diabet të tipit 2.',
  heading: 'Pyetësori i rrezikut për diabet',
  intro: 'Rreziku yt për diabet të tipit 2 në 5 vitet e ardhshme.',
  resultTitle: 'Rreziku yt për diabet',
  footnote:
    'Pikët totale mund ta mbivlerësojnë rrezikun te personat nën 25 vjeç. Për belin, “Po” te pyetja për prejardhjen përdor kufijtë më të ulët.',
  questions: {
    descent: {
      prompt: 'A ke prejardhje aborigjene, nga ishujt e Ngushticës Torres, nga ishujt e Paqësorit ose maori?',
      options: { no: 'Jo', yes: 'Po' },
    },
    birthplace: {
      prompt: 'Ku ke lindur?',
      options: {
        asia: 'Në Azi (përfshirë nënkontinentin indian)',
        'mena-se': 'Në Lindjen e Mesme, Afrikën e Veriut ose Evropën Jugore',
        other: 'Diku tjetër',
      },
    },
    historywithdiabetes: {
      prompt: 'A ka ndonjë të afërm të ngushtë (prind, vëlla ose motër) të diagnostikuar me diabet?',
      options: { no: 'Jo', yes: 'Po' },
    },
    glucosehistory: {
      prompt:
        'A të kanë thënë ndonjëherë se ke sheqer të lartë në gjak (p.sh. gjatë një kontrolli ose një sëmundjeje)?',
      prompt_female:
        'A të kanë thënë ndonjëherë se ke sheqer të lartë në gjak (p.sh. gjatë një kontrolli, një sëmundjeje ose shtatzënisë)?',
      options: { no: 'Jo', yes: 'Po' },
    },
    bpmedication: {
      prompt: 'A merr aktualisht ilaçe për tensionin e lartë?',
      options: { no: 'Jo', yes: 'Po' },
    },
    vegfruit: {
      prompt: 'Sa shpesh ha perime ose fruta të freskëta?',
      options: { everyday: 'Çdo ditë', noteveryday: 'Jo çdo ditë' },
    },
    physicalactivity: {
      prompt: 'Mesatarisht, a bën të paktën 2.5 orë aktivitet fizik në javë (p.sh. 30 minuta në 5 ditë)?',
      options: { yes: 'Po', no: 'Jo' },
    },
  },
  numbers: {
    waistMeasurement: {
      prompt: 'Sa është perimetri i belit?',
      helper: 'Mate belin poshtë brinjëve (rreth kërthizës) duke qëndruar në këmbë.',
    },
  },
  tiers: { low: 'Rrezik i ulët', intermediate: 'Rrezik mesatar', high: 'Rrezik i lartë' },
  advice: {
    low: ['Rrezik i ulët: rreth 1 në 100 për 5 vjet.', 'Vazhdo me zakonet e shëndetshme.'],
    intermediateLow: 'Rrezik mesatar: rreth 1 në 50 për 5 vjet.',
    intermediateHigh: 'Rrezik mesatar: rreth 1 në 30 për 5 vjet.',
    intermediateDetails: [
      'Tregoja këtë rezultat mjekut.',
      'Tani është koha më e mirë për të vepruar: një analizë e thjeshtë gjaku e konfirmon.',
    ],
    high: [
      'Rrezik i lartë: nga 1 në 14 deri në 1 në 3 për 5 vjet. Mund të kesh diabet pa e ditur.',
      'Shko së shpejti te mjeku për një analizë gjaku.',
    ],
  },
  tips: {
    activity: 'Ec shpejt 30 min shumicën e ditëve. Ndihmon edhe pa ndryshuar peshën.',
    vegfruit: 'Shto perime ose fruta në çdo vakt. Edhe të ngrirat vlejnë.',
    waist: 'Edhe humbja e 5% të peshës e ul shumë rrezikun.',
    family: 'Diabeti është në familjen tënde: bëj analizën e sheqerit çdo 1–2 vjet.',
    glucose: 'Ke pasur sheqer të lartë më parë: pyet mjekun për një analizë kontrolli.',
  },
};
