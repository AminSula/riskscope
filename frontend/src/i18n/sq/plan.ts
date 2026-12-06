// Albanian texts for the exercise and diet page
import type { plan as En } from '../en/plan';

export const plan: typeof En = {
  title: 'Ushtrime dhe ushqim',
  tipsTitle: 'Këshilla për ty',
  top: 'Më e rëndësishmja për ty',
  intro: 'Zgjidh deri në 3 këshilla për javën tënde dhe shëno ditët kur i bën.',
  doctorHigh_one: 'Një rezultat është i lartë. Fol me mjekun para ndryshimeve të mëdha.',
  doctorHigh_other: '{{count}} rezultate janë të larta. Fol me mjekun para ndryshimeve të mëdha.',
  week: {
    title: 'Java ime',
    empty_one: 'Shtyp + te një këshillë për ta shtuar këtu.',
    empty_other: 'Shtyp + te një këshillë për ta shtuar këtu.',
    body: 'Nis nga e para çdo të hënë.',
    add: 'Shto në javën time',
    addOne: 'Shto {{name}} në javën time',
    full_one: 'Mund të kesh {{count}} këshillë në javën tënde.',
    full_other: 'Mund të kesh deri në {{count}} këshilla në javën tënde.',
    remove: 'Hiq {{name}} nga java ime',
    days_one: 'E bërë {{count}} ditë këtë javë',
    days_other: 'E bërë {{count}} ditë këtë javë',
  },
  doctor:
    'Këshilla të përgjithshme, jo mjekim. Fol me mjekun para ndryshimeve të mëdha, sidomos me një rezultat të lartë.',
  allGood: 'Rezultatet duken mirë. Këto të ndihmojnë t’i mbash ashtu.',
  empty: 'Përfundo një kontroll për të marrë këshilla për ty.',
  doctorNote: 'Me një rezultat të lartë, fol më parë me mjekun.',
  areas: { move: 'Lëviz më shumë', eat: 'Ha shëndetshëm', habits: 'Zakonet e përditshme' },
  reasons: { bmi: 'BMI', smoking: 'Duhani' },
  tips: {
    walk30: {
      title: 'Ec shpejt 30 minuta në ditë',
      text: '5 ditë në javë, aq shpejt sa të flasësh me vështirësi. Vlejnë edhe ecjet 10-minutëshe.',
    },
    afterMeals: {
      title: 'Një shëtitje e shkurtër pas ngrënies',
      text: '10 minuta në këmbë pas buke e ndihmojnë trupin me sheqerin.',
    },
    strength: {
      title: 'Ushtrime force dy herë në javë',
      text: 'Mbledhje në gjunjë, shtytje në mur ose pesha të lehta. Muskujt e fortë djegin më shumë sheqer.',
    },
    gentle: {
      title: 'Lëvizje e lehtë dhe e rregullt',
      text: 'Noti, biçikleta ose joga mund të sjellin më pak migrena. Ngrohu ngadalë.',
    },
    daylight: {
      title: 'Dil në dritën e ditës në mëngjes',
      text: 'Një shëtitje në mëngjes e rregullon orën e trupit për gjumë më të mirë.',
    },
    indoorPollen: {
      title: 'Ushtrohu brenda kur ka shumë polen',
      text: 'Poleni kulmon në mëngjes dhe me erë. Dil pas shiut ose në mbrëmje.',
    },
    restWhenIll: {
      title: 'Pusho derisa të ndihesh më mirë',
      text: 'Pa ushtrime të rënda me temperaturë. Ecjet e lehta janë në rregull kur përmirësohesh.',
    },
    fibre: {
      title: 'Më shumë fibra, më pak karbohidrate të bardha',
      text: 'Bukë, oriz e makarona integrale, dhe gjysmën e pjatës perime.',
    },
    sugaryDrinks: {
      title: 'Hiq pijet me sheqer',
      text: 'Pijet e gazuara dhe lëngjet e ngrenë sheqerin shpejt. Zgjidh ujë ose çaj pa sheqer.',
    },
    mediterranean: {
      title: 'Ha si në Mesdhe',
      text: 'Vaj ulliri, peshk dy herë në javë, fasule, arra dhe perime. Më pak mish të kuq.',
    },
    lowSalt: {
      title: 'Më pak se një lugë çaji kripë në ditë',
      text: 'Rreth 5 g. Shumica fshihet te buka, djathi dhe ushqimet e gatshme: lexo etiketat.',
    },
    potassium: {
      title: 'Fruta, perime dhe fasule çdo ditë',
      text: 'Kaliumi i tyre ul tensionin. Provo banane, spinaq, domate, fasule.',
    },
    portions: {
      title: 'Racione më të vogla',
      text: 'Pjatë më e vogël, ha ngadalë, pa porcion të dytë. Humbja e 5% të peshës ul disa rreziqe.',
    },
    enoughEnergy: {
      title: 'Ha mjaftueshëm për të mbajtur forcën',
      text: 'Tri vakte dhe ndërmjet arra, kos ose vezë. Po humb peshë pa e dashur? Shko te mjeku.',
    },
    regularMeals: {
      title: 'Vakte të rregullta dhe ujë mjaftueshëm',
      text: 'Vaktet e humbura dhe etja sjellin migrenë. Ha në orar, mbaj ujë pranë.',
    },
    lightDinner: {
      title: 'Darkë e lehtë dhe herët',
      text: 'Vaktet e rënda 2–3 orë para gjumit. Kafen dhe çajin e fortë vetëm në mëngjes.',
    },
    warmFluids: {
      title: 'Shumë pije të ngrohta',
      text: 'Çaji me mjaltë, supa dhe uji e qetësojnë fytin dhe të mbajnë të hidratuar.',
    },
    sleepSchedule: {
      title: 'E njëjta orë gjumi, e njëjta orë zgjimi',
      text: 'Edhe në fundjavë. Një ritëm i qëndrueshëm ndihmon gjumin dhe migrenën.',
    },
    screens: {
      title: 'Pa ekrane në orën e fundit',
      text: 'Telefonin mënjanë, dritat ulët. Lexo ose dëgjo diçka të qetë.',
    },
    migraineDiary: {
      title: 'Mbaj një ditar të dhimbjeve të kokës',
      text: 'Shëno gjumin, ushqimin, stresin dhe ciklin. Modelet tregojnë çfarë të shmangësh.',
    },
    pollen: {
      title: 'Mbaje polenin larg',
      text: 'Shiko parashikimin, bëj dush pasi vjen nga jashtë, mbaji dritaret mbyllur në mëngjes.',
    },
    alcohol: {
      title: 'Pak alkool',
      text: 'Disa ditë pa alkool në javë. Alkooli ngre tensionin dhe prish gjumin.',
    },
    smokingQuit: {
      title: 'Kërko ndihmë për të lënë duhanin',
      text: 'Ndryshimi më i madh për zemrën dhe mushkëritë. Mjeku ose farmacisti të ndihmojnë.',
    },
  },
};
