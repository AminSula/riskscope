import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { isProfileFieldAnswered } from '../models/profile-field';
import { defaultProfile } from '../models/user-profile';
import { useUserProfile } from '../context/UserProfileContext';
import { useResultsLog } from '../context/ResultsLogContext';
import { useAssessmentAnswers } from '../context/AssessmentAnswersContext';
import {
  computeResult,
  isFieldAnswered,
  savedResult,
  visibleNumberFields,
  visibleQuestions,
} from '../utils/assessment';
import { factValue, withFacts } from '../utils/facts';

// One check page's answers, score and actions. Once a result is saved, its score and answers are frozen.
export function useAssessment(config: AssessmentConfig<AssessmentForm>) {
  const { t } = useTranslation();
  const { profile, setFact } = useUserProfile();
  const { log, record } = useResultsLog();
  const { answers, update } = useAssessmentAnswers();
  const [retaking, setRetaking] = useState(false);

  const saved = answers[config.key];
  const form = useMemo(
    () => withFacts(config, { ...config.defaultForm, ...saved?.answers }, profile),
    [config, saved, profile],
  );
  const latest = log[config.key]?.latest ?? null;
  const hasCalculated = (saved?.calculated ?? false) && latest !== null && !retaking;

  const snapshot = useMemo(
    () =>
      hasCalculated && latest?.answers
        ? {
            form: { ...config.defaultForm, ...latest.answers },
            profile: { ...defaultProfile, ...latest.profile, facts: { ...latest.profile?.facts } },
          }
        : null,
    [hasCalculated, latest, config],
  );

  const ownFields = [
    ...visibleQuestions(config, form, profile).map((q) => q.field),
    ...visibleNumberFields(config, form, profile).map((nf) => nf.field),
  ];
  const answeredCount =
    ownFields.filter((f) => isFieldAnswered(config, form, f)).length +
    config.profileFields.filter((pf) => isProfileFieldAnswered(profile, pf)).length;
  const totalCount = ownFields.length + config.profileFields.length;
  const allFilled = answeredCount === totalCount;

  const live = computeResult(config, form, profile);
  const { total, tier } = (hasCalculated && savedResult(config, latest)) || live;
  const tierLabel = t(`assess.${config.key}.tiers.${tier.key}`);

  // Answers given before lasting answers existed are copied to the profile once, so they aren't asked again
  useEffect(() => {
    for (const q of config.questions) {
      const own = saved?.answers?.[q.field];
      if (q.fact && typeof own === 'string' && own && factValue(q, profile) === undefined) setFact(q.fact, own);
    }
  }, [config, saved, profile, setFact]);

  const setField = useCallback(
    (field: string, value: string | number | null) => {
      const fact = config.questions.find((q) => q.field === field)?.fact;
      if (fact && typeof value === 'string') setFact(fact, value);
      update(config.key, (prev) => ({
        answers: { ...config.defaultForm, ...prev?.answers, [field]: value },
        calculated: prev?.calculated ?? false,
      }));
    },
    [update, setFact, config],
  );

  const calculate = () => {
    if (!allFilled) return;
    const liveLabel = t(`assess.${config.key}.tiers.${live.tier.key}`);
    record(config.key, { total: live.total, tierKey: live.tier.key, tierLabel: liveLabel, answers: form, profile });
    update(config.key, (prev) => ({ answers: prev?.answers ?? config.defaultForm, calculated: true }));
    setRetaking(false);
  };

  const takeAgain = () => setRetaking(true);

  const backToResult = () => {
    if (!latest) return;
    setRetaking(false);
    // Older versions saved "not calculated" on Take again; this puts the result back
    if (!saved?.calculated)
      update(config.key, (prev) => ({ answers: prev?.answers ?? config.defaultForm, calculated: true }));
  };

  return {
    config,
    form: snapshot?.form ?? form,
    profile: snapshot?.profile ?? profile,
    setField,
    isAnswered: (field: string) => isFieldAnswered(config, form, field),
    answeredCount,
    totalCount,
    allFilled,
    total,
    tier,
    tierLabel,
    hasCalculated,
    latest,
    calculate,
    takeAgain,
    backToResult,
  };
}

export type AssessmentEngine = ReturnType<typeof useAssessment>;
