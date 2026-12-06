// Albanian texts for the hypertension risk check.
import type { hypertension as En } from '../en/hypertension';

export const hypertension: typeof En = {
  name: 'Tensioni i lartë',
  description: 'Rreziku yt për tension të lartë.',
  heading: 'Vlerësimi i rrezikut për hipertension',
  intro: 'Faktorët e tu të rrezikut për tension të lartë. Vetëm për informim.',
  resultTitle: 'Rreziku yt për tension të lartë',
  questions: {
    family: {
      prompt: 'A kanë prindërit, vëllezërit ose motrat tension të lartë?',
      options: {
        none: 'Asnjë histori familjare e njohur',
        one: 'Një prind, vëlla ose motër',
        multiple: 'Të dy prindërit ose disa të afërm',
      },
    },
    sodium: {
      prompt: 'Sa shpesh u shton kripë ushqimeve ose ha ushqime të përpunuara?',
      options: { rare: 'Rrallë ose kurrë', sometimes: 'Ndonjëherë (3–4 herë në javë)', regular: 'Rregullisht' },
    },
    activity: {
      prompt: 'A je mesatarisht aktiv për 30 minuta, 5 ose më shumë herë në javë?',
      options: { yes: 'Po', no: 'Jo' },
    },
    alcohol: {
      prompt: 'Sa shpesh pi alkool?',
      options: {
        rare: 'Rrallë ose kurrë',
        occasion: 'Herë pas here (1–2 në javë)',
        regular: 'Rregullisht (më shumë se 2 në ditë)',
      },
    },
    stress: {
      prompt: 'A je shpesh shumë i stresuar, ose a fle më pak se 6 orë natën?',
      options: { no: 'Jo', yes: 'Po' },
    },
  },
  tiers: { low: 'Rrezik i ulët', moderate: 'Rrezik mesatar', high: 'Rrezik i lartë' },
  advice: {
    low: 'Zakonet dhe faktorët e pandryshueshëm duken shumë mirë. Rreziku është i vogël, por jo zero.',
    lowDetails: 'Mbaj peshë të shëndetshme dhe qëndro aktiv që ta mbash të ulët.',
    moderate: 'Janë të pranishëm disa faktorë rreziku.',
    moderateDetails: [
      'Kontrollo tensionin rregullisht. Më shumë fruta, perime e drithëra të plota; shumë më pak ushqime të kripura e të përpunuara.',
      'Synim: 150 minuta ecje të shpejtë në javë.',
    ],
    moderateWeight: 'Vendos një synim realist për të humbur pak peshë.',
    high: 'Janë të pranishëm shumë faktorë rreziku. Kontrollo tensionin së shpejti. Më pak kripë e alkool dhe më shumë lëvizje bëjnë diferencë të madhe.',
  },
  tips: {
    sodium: 'Shije para se të hedhësh kripë. Buka, djathi dhe gatimet e gatshme fshehin shumë.',
    activity: '30 minuta ecje e shpejtë shumicën e ditëve mund ta ulë tensionin me 5–8 pikë.',
    alcohol: 'Maksimumi një pije në ditë, me disa ditë pa alkool çdo javë.',
    stress: 'Ruaje gjumin dhe çlodhu çdo ditë: një shëtitje, frymëmarrje të thella, miqtë.',
  },
};
