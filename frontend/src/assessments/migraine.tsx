import { useTranslation } from 'react-i18next';
import type { AdviceProps } from '../models/assessment';
import type { AnswerRule, QuestionDef } from '../models/question';
import { Lines } from '../components/Lines';
import { defineAssessment, opts, sumTilePoints } from './define';

type YesNo = '' | 'no' | 'yes';
type MigraineForm = {
  frequency: '' | 'none' | '1-3' | '4-7' | '8-14' | '15plus';
  duration: '' | 'short' | 'medium' | 'long';
  side: YesNo;
  throbbing: YesNo;
  nausea: YesNo;
  light: YesNo;
  disability: YesNo;
  activity: YesNo;
  aura: YesNo;
  painkillers: '' | 'few' | 'many';
};

const defaultForm: MigraineForm = {
  frequency: '',
  duration: '',
  side: '',
  throbbing: '',
  nausea: '',
  light: '',
  disability: '',
  activity: '',
  aura: '',
  painkillers: '',
};

// A no / yes question where yes is worth `yes` points
const YES_NO = (yes: number) => opts({ no: 0, yes });

// The other questions only matter for people who get headaches (shown until "Hardly ever" is picked)
const hasHeadaches: AnswerRule<boolean> = (f) => f.frequency !== 'none';

// Migraine features from the IHS criteria and ID-Migraine (nausea, light, disability). Texts: i18n/<lang>/migraine.ts
const QUESTIONS: QuestionDef[] = [
  { field: 'frequency', icon: 'calendar', options: opts({ none: 0, '1-3': 1, '4-7': 2, '8-14': 3, '15plus': 4 }) },
  { field: 'duration', icon: 'clock', options: opts({ short: 0, medium: 2, long: 1 }), showIf: hasHeadaches },
  { field: 'side', icon: 'brain', options: YES_NO(1), showIf: hasHeadaches },
  { field: 'throbbing', icon: 'heart-pulse', options: YES_NO(1), showIf: hasHeadaches },
  { field: 'nausea', icon: 'droplet', options: YES_NO(2), showIf: hasHeadaches },
  { field: 'light', icon: 'sun', options: YES_NO(2), showIf: hasHeadaches },
  { field: 'disability', icon: 'activity', options: YES_NO(2), showIf: hasHeadaches },
  { field: 'activity', icon: 'stairs', options: YES_NO(1), showIf: hasHeadaches },
  { field: 'aura', icon: 'eye', options: YES_NO(1), showIf: hasHeadaches },
  { field: 'painkillers', icon: 'pill', options: opts({ few: 0, many: 2 }), showIf: hasHeadaches },
];

// Advice for the band, plus notes for very frequent headaches and painkiller overuse
function MigraineAdvice({ tierKey, form, details, callout }: AdviceProps<MigraineForm>) {
  const { t } = useTranslation();
  return (
    <>
      <p>{t(`assess.migraine.advice.${tierKey}`)}</p>
      {tierKey !== 'unlikely' && details(<Lines k={`assess.migraine.advice.${tierKey}Details`} ordered />)}
      {form.frequency === '15plus' && callout(t('assess.migraine.advice.chronicCallout'))}
      {form.painkillers === 'many' && callout(t('assess.migraine.advice.overuseCallout'))}
    </>
  );
}

export const migraine = defineAssessment<MigraineForm>({
  key: 'migraine',
  icon: 'brain',
  defaultForm,
  questions: QUESTIONS,
  profileFields: [],
  maxScore: 18, // 4 + 2 + 1 + 1 + 2 + 2 + 2 + 1 + 1 + 2
  // Adds up the answers (skipped questions count 0)
  computeTotal: (f, profile) => sumTilePoints(QUESTIONS, f, profile),
  tiers: [
    { key: 'unlikely', max: 4, gaugeTier: 'low' },
    { key: 'possible', max: 9, gaugeTier: 'moderate' },
    { key: 'likely', max: Infinity, gaugeTier: 'high' },
  ],
  Advice: MigraineAdvice,
  // Picks tips that match the answers
  tips: (f, profile) =>
    hasHeadaches(f, profile)
      ? [
          'diary',
          'routine',
          ...(f.light === 'yes' || f.nausea === 'yes' ? ['dark'] : []),
          ...(f.painkillers === 'many' ? ['painkillers'] : []),
          ...(f.aura === 'yes' ? ['aura'] : []),
          ...(f.disability === 'yes' ? ['prevention'] : []),
        ]
      : [],
  recheckDays: 30,
});
