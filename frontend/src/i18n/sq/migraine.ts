// Albanian texts for the migraine check.
import type { migraine as En } from '../en/migraine';

export const migraine: typeof En = {
  name: 'Migrena',
  description: 'A duken dhimbjet e kokës si migrenë?',
  heading: 'Kontrolli për migrenë',
  intro:
    'Bazuar në pyetjet që përdorin mjekët. Një dhimbje koke e papritur dhe shumë e fortë, ose me dobësi, konfuzion apo vështirësi në të folur, kërkon ndihmë urgjente.',
  resultTitle: 'Modeli i migrenës sate',
  questions: {
    frequency: {
      prompt: 'Sa ditë në muaj ke dhimbje koke?',
      options: {
        none: 'Pothuajse kurrë',
        '1-3': '1–3 ditë',
        '4-7': '4–7 ditë',
        '8-14': '8–14 ditë',
        '15plus': '15 ditë ose më shumë',
      },
    },
    duration: {
      prompt: 'Pa ilaçe, sa zgjat zakonisht një dhimbje e fortë koke?',
      options: { short: 'Më pak se 4 orë', medium: '4 orë deri në 3 ditë', long: 'Më shumë se 3 ditë' },
    },
    side: { prompt: 'A është dhimbja shpesh në njërën anë të kokës?', options: { no: 'Jo', yes: 'Po' } },
    throbbing: { prompt: 'A pulson ose rreh dhimbja?', options: { no: 'Jo', yes: 'Po' } },
    nausea: { prompt: 'A të vjen për të vjellë gjatë dhimbjes së kokës?', options: { no: 'Jo', yes: 'Po' } },
    light: { prompt: 'A të shqetëson shumë drita gjatë dhimbjes së kokës?', options: { no: 'Jo', yes: 'Po' } },
    disability: {
      prompt:
        'Në 3 muajt e fundit, a të ka penguar dhimbja e kokës të punosh, të studiosh ose të bësh punët e nevojshme për një ditë ose më shumë?',
      options: { no: 'Jo', yes: 'Po' },
    },
    activity: {
      prompt: 'A e përkeqëson dhimbjen aktiviteti i zakonshëm, si ecja ose ngjitja e shkallëve?',
      options: { no: 'Jo', yes: 'Po' },
    },
    aura: {
      prompt: 'Para dhimbjes, a sheh ndonjëherë drita që shkëlqejnë ose vija zigzag, ose ndien mpirje?',
      options: { no: 'Jo', yes: 'Po' },
    },
    painkillers: {
      prompt: 'Sa ditë në muaj merr qetësues dhimbjesh për kokën?',
      options: { few: 'Më pak se 10 ditë', many: '10 ditë ose më shumë' },
    },
  },
  tiers: { unlikely: 'Migrenë e pagjasë', possible: 'Migrenë e mundshme', likely: 'Migrenë e gjasshme' },
  advice: {
    unlikely: 'Dhimbjet e kokës nuk duken shumë si migrenë. Ki kujdes nëse ndryshojnë.',
    possible: 'Disa shenja përputhen me migrenën. Një ditar një-mujor e ndihmon mjekun ta dallojë.',
    possibleDetails: [
      'Shëno çdo dhimbje: data, sa zgjati, çfarë more, shkaktari i mundshëm.',
      'Gjumi, vaktet dhe uji i rregullt parandalojnë shumë dhimbje.',
    ],
    likely: 'Shumë shenja të migrenës. Fol me mjekun: ka trajtime të mira.',
    likelyDetails: [
      'Merr qetësuesin herët, kur dhimbja është ende e lehtë.',
      '4 ose më shumë ditë me dhimbje në muaj? Pyet për parandalim.',
    ],
    chronicCallout: 'Dhimbjet 15+ ditë në muaj duhen kontrolluar nga mjeku.',
    overuseCallout: 'Qetësuesit 10+ ditë në muaj mund të shkaktojnë më shumë dhimbje. Fol me mjekun.',
  },
  tips: {
    diary: 'Mbaj një ditar dhimbjesh për një muaj për të parë modelet.',
    routine: 'Gjumë dhe vakte të rregullta. Vaktet e humbura janë shkaktar i shpeshtë.',
    dark: 'Gjatë krizës: një dhomë e errët, e qetë dhe diçka e ftohtë në ballë.',
    painkillers: 'Qetësues më pak se 10 ditë në muaj.',
    aura: 'Tregoji mjekut për aurën: ka rëndësi për disa ilaçe.',
    prevention: 'Dhimbje që të pengojnë punën? Pyet mjekun për parandalim.',
  },
};
