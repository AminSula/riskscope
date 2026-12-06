// Albanian texts for the heart attack risk check.
import type { heart as En } from '../en/heart';

export const heart: typeof En = {
  name: 'Rreziku për infarkt',
  description: 'Një vështrim i shpejtë te faktorët e rrezikut për zemrën.',
  heading: 'Vlerësimi i rrezikut për infarkt',
  intro: 'Bazuar në faktorë të zakonshëm rreziku. Vetëm për informim, jo këshillë mjekësore.',
  resultTitle: 'Rreziku yt për infarkt',
  questions: {
    family: {
      prompt: 'A ka pasur ndonjë prind, vëlla ose motër infarkt para moshës 60 vjeç?',
      options: { no: 'Jo', yes: 'Po' },
    },
    bp: { prompt: 'A merr ilaçe për tensionin e lartë?', options: { no: 'Jo', yes: 'Po' } },
    chol: {
      prompt: 'A të kanë thënë ndonjëherë se ke kolesterol të lartë, ose a merr statina?',
      options: { no: 'Jo', yes: 'Po' },
    },
    activity: {
      prompt: 'A je mesatarisht ose shumë aktiv për të paktën 30 minuta, 3 ose më shumë herë në javë?',
      options: { yes: 'Po, rregullisht aktiv', no: 'Jo, pak ose aspak aktivitet i rregullt' },
    },
    diabetes: { prompt: 'A je diagnostikuar ndonjëherë me diabet të tipit 1 ose 2?', options: { no: 'Jo', yes: 'Po' } },
    diet: {
      prompt: 'A ha të paktën pesë porcione fruta dhe perime në ditë?',
      options: { yes: 'Po, 5 ose më shumë porcione', no: 'Jo, më pak se 5 porcione' },
    },
  },
  tiers: { low: 'Rrezik i ulët', moderate: 'Rrezik mesatar', high: 'Rrezik i lartë' },
  advice: {
    low: 'Zakonet dhe historia familjare duken shumë mirë për zemrën.',
    lowDetails: 'Vazhdo kështu: 150 minuta lëvizje në javë dhe shumë ushqime të plota.',
    moderate: 'Mesatar: një ose dy gjëra duan vëmendje.',
    moderateActivity:
      'Pa lëvizje? Fillo me ecje të shpejtë 3–5 herë në javë. Je aktiv? Shto stërvitje force dy herë në javë.',
    moderateDiet: 'Ha 5 porcione fruta e perime në ditë, më shumë drithëra të plota, më pak yndyrë e sheqer.',
    moderateMeds: 'Vazhdo t’i marrësh ilaçet e tensionit ose kolesterolit siç të janë dhënë.',
    moderateSmoking: 'Pi duhan? Kërko ndihmë për ta lënë. Është hapi më i madh.',
    moderateUnderweight:
      'BMI-ja jote është nën të shëndetshmen (18.5–24.9). Pyet mjekun për shtim të shëndetshëm peshe.',
    moderateHealthyWeight: 'BMI-ja jote është e shëndetshme (18.5–24.9). Mbaje kështu.',
    moderateOverweight: 'Vendos synime të vogla për peshën: vakte të balancuara dhe më shumë lëvizje.',
    high: 'Disa faktorë rreziku mblidhen bashkë. Fol me mjekun.',
    veryHigh: 'Rrezik i lartë: shko së shpejti te mjeku për kontroll dhe një plan.',
  },
  tips: {
    activity: 'Ec 10 minuta pas çdo vakti. Mblidhen shpejt.',
    diet: 'Gjysmën e pjatës perime. Vaj ulliri, arra e peshk në vend të gjalpit e mishit të kuq.',
    meds: 'Merr ilaçet e zemrës çdo ditë, edhe kur ndihesh mirë.',
    diabetes: 'Sheqeri brenda kufijve e mbron zemrën.',
    family: 'Sëmundjet e zemrës janë në familje: kontrollo tensionin dhe kolesterolin çdo vit.',
  },
};
