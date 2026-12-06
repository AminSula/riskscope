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

/**
 * Everything one check page needs: its answers, the score and the actions.
 * While the questions are open the score is live; once a result is saved it is frozen, and so are
 * the answers and profile it shows (taken from the result itself, not from today's profile).
 * Each page that calls it gets its own state.
 */
export function useAssessment(config: AssessmentConfig<AssessmentForm>) {
  const { t } = useTranslation();
  const { profile, setFact } = useUserProfile();
  const { log, record } = useResultsLog();
  const { answers, update } = useAssessmentAnswers();
  // True while taking the check again. Kept on this page only, so leaving half-way keeps the old result.
  const [retaking, setRetaking] = useState(false);

  // Saved answers, with defaults for questions added later, and the lasting answers from the profile on top
  const saved = answers[config.key];
  const form = useMemo(
    () => withFacts(config, { ...config.defaultForm, ...saved?.answers }, profile),
    [config, saved, profile],
  );
  // The newest saved result; the page shows it read-only until the user takes the check again
  const latest = log[config.key]?.latest ?? null;
  const hasCalculated = (saved?.calculated ?? false) && latest !== null && !retaking;

  // The answers and profile the saved result was based on. Older results have none: they show today's.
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

  // Only the questions that apply right now count (conditional ones may be hidden)
  const ownFields = [
    ...visibleQuestions(config, form, profile).map((q) => q.field),
    ...visibleNumberFields(config, form, profile).map((nf) => nf.field),
  ];
  const answeredCount =
    ownFields.filter((f) => isFieldAnswered(config, form, f)).length +
    config.profileFields.filter((pf) => isProfileFieldAnswered(profile, pf)).length;
  const totalCount = ownFields.length + config.profileFields.length;
  const allFilled = answeredCount === totalCount;

  // Live score from the current answers: used while answering, and saved by "See my result"
  const live = computeResult(config, form, profile);
  // On the result page the score comes from the history, so it can't change on its own
  const { total, tier } = (hasCalculated && savedResult(config, latest)) || live;
  const tierLabel = t(`assess.${config.key}.tiers.${tier.key}`);

  // Answers given before lasting answers existed are copied to the profile once, so they aren't asked again
  useEffect(() => {
    for (const q of config.questions) {
      const own = saved?.answers?.[q.field];
      if (q.fact && typeof own === 'string' && own && factValue(q, profile) === undefined) setFact(q.fact, own);
    }
  }, [config, saved, profile, setFact]);

  // Saves one answer; a lasting one is also saved on the profile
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

  // Saves the live score, with the answers and profile behind it, as a new history entry and shows it locked
  const calculate = () => {
    if (!allFilled) return;
    const liveLabel = t(`assess.${config.key}.tiers.${live.tier.key}`);
    record(config.key, { total: live.total, tierKey: live.tier.key, tierLabel: liveLabel, answers: form, profile });
    update(config.key, (prev) => ({ answers: prev?.answers ?? config.defaultForm, calculated: true }));
    setRetaking(false);
  };

  // Opens the questions again with the last answers filled in. Nothing is saved until "See my result".
  const takeAgain = () => setRetaking(true);

  // Leaves the questions and shows the saved result again (only when there is one)
  const backToResult = () => {
    if (!latest) return;
    setRetaking(false);
    // Older versions saved "not calculated" on Take again; this puts the result back
    if (!saved?.calculated)
      update(config.key, (prev) => ({ answers: prev?.answers ?? config.defaultForm, calculated: true }));
  };

  return {
    config,
    // On the result page: what the result was based on. While answering: the current answers and profile.
    form: snapshot?.form ?? form,
    profile: snapshot?.profile ?? profile,
    setField,
    // Checks if one question has a usable answer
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

/** What useAssessment returns, for typing props. */
export type AssessmentEngine = ReturnType<typeof useAssessment>;
