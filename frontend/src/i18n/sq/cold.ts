// Albanian texts for the cold severity check.
import type { cold as En } from '../en/cold';

export const cold: typeof En = {
  name: 'Ashpërsia e ftohjes',
  description: 'Sa e rëndë është ftohja dhe çfarë të presësh.',
  heading: 'Vlerësimi i ashpërsisë së ftohjes',
  intro:
    'Sa e rëndë është ftohja tani? Vështirësi në frymëmarrje, dhimbje gjoksi ose temperaturë mbi 39.4°C? Kërko ndihmë mjekësore menjëherë.',
  resultTitle: 'Ashpërsia e ftohjes sate',
  questions: {
    duration: {
      prompt: 'Sa kohë ke që ke simptoma të dukshme?',
      options: {
        under2: 'Më pak se 2 ditë (fillimi)',
        '3-7': '3–7 ditë (kulmi)',
        '8-14': '8–14 ditë (shërimi ose zgjatja)',
        over14: 'Më shumë se 14 ditë',
      },
    },
    nasal: {
      prompt: 'Sa të rënda janë simptomat e hundës?',
      options: {
        mild: 'Hundë pak e zënë, e përballueshme',
        moderate: 'Hundë mjaft e zënë, më pengon të fle ose të flas',
        severe: 'Hundë krejt e zënë ose rrjedhje e vazhdueshme',
      },
    },
    cough: {
      prompt: 'Sa i rëndë është kolla ose dhimbja e fytit?',
      options: {
        mild: 'Gërvishtje e lehtë, kollë e thatë herë pas here',
        moderate: 'Dhimbje mesatare, kriza të shpeshta kolle',
        severe: 'Dhimbje e fortë kur gëlltis, kollë e thellë e vazhdueshme',
      },
    },
    fatigue: {
      prompt: 'Sa të prekin lodhja dhe dhimbjet e trupit?',
      options: {
        mild: 'Pak i lodhur, por i bëj punët e ditës',
        moderate: 'Mjaft i lodhur, e kam të vështirë të përqendrohem ose të punoj',
        severe: 'I rraskapitur, me dhimbje të forta, mezi ngrihem nga shtrati',
      },
    },
    fever: {
      prompt: 'A ke pasur temperaturë?',
      options: {
        none: 'Jo, ose nën 37.8°C',
        low: 'Temperaturë e lehtë, 37.8–38.9°C',
        high: 'Temperaturë mesatare ose e lartë, mbi 38.9°C',
      },
    },
  },
  tiers: { mild: 'Ftohje e lehtë ose në fund', moderate: 'Ftohje mesatare', severe: 'Ftohje e rëndë ose si grip' },
  advice: {
    mild: 'Simptoma të lehta, ose pothuajse mbaruar. Ditët më ngjitëse ka të ngjarë të kenë kaluar.',
    mildDetails: [
      'Pi shumë: ujë, çaj bimësh ose supë të lehtë.',
      'Fli 7–9 orë; shmang stërvitjen e rëndë edhe disa ditë.',
      'Një spërkatës me ujë të kripur ndihmon hundën e zënë.',
      'Laj duart; kollitu në bërryl.',
    ],
    moderate: 'Ka të ngjarë të jesh në kulmin e ftohjes. E pakëndshme, por kalohet në shtëpi.',
    moderateDetails: [
      'Pusho në shtëpi nëse mundesh. Një jastëk më shumë e qetëson kollën.',
      'Paracetamoli ose ibuprofeni lehtësojnë dhimbjet. Ndiq dozën në paketë.',
      'Ajri i lagësht ndihmon: një dush i ngrohtë ose një lagështues.',
      'Mat temperaturën çdo ditë. Po përkeqësohesh? Shko te mjeku.',
    ],
    severe: 'Duket serioze, ndoshta grip. Kontakto mjekun së shpejti.',
    longCallout: 'Simptoma mbi dy javë? Shko te mjeku.',
  },
  tips: {
    fluids: 'Temperatura të than: mbaj ujë pranë dhe pi shpesh.',
    rest: 'Pusho. Pa stërvitje deri një ditë pasi të ikë temperatura.',
    throat: 'Dhimbje fyti: gargara me ujë të kripur ose mjaltë në çaj (jo mjaltë nën 1 vjeç).',
    doctor: 'Mbi dy javë? S’është më ftohje e zakonshme: shko te mjeku.',
  },
};
