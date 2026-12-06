import { useCallback, useEffect, useState } from 'react';
import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { isProfileFieldAnswered } from '../models/profile-field';
import { useAuth } from '../context/AuthContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useResultsLog } from '../context/ResultsLogContext';
import { usePersistentState } from './usePersistentState';
import { userKey } from '../lib/storage';
import { isFieldAnswered, tierFor } from '../lib/assessment';

/**
 * Angular: `class AssessmentEngine` — each disease component did `new AssessmentEngine(CONFIG, ...)`
 * and the class held signals, computeds and effects.
 *
 * React: a *custom hook*. It's just a function whose name starts with "use" and that calls other
 * hooks. Every component that calls useAssessment(config) gets its own independent state, exactly
 * like each Angular component got its own engine instance.
 *
 * The big mental-model difference:
 *   - Angular signals: you declare `computed(() => ...)` once and Angular tracks dependencies.
 *   - React: the whole function re-runs on every render, so derived values are just `const`s.
 *     There's nothing to subscribe to — if `form` or `profile` changed, this function ran again.
 */
export function useAssessment(config: AssessmentConfig<AssessmentForm>) {
  const { user } = useAuth();
  const username = user?.username ?? 'anonymous';
  const { profile } = useUserProfile();
  const { record, updateLatest } = useResultsLog();

  // ---- state (Angular: signal(...)) ----
  const [form, setForm] = usePersistentState<AssessmentForm>(userKey(username, `${config.key}Form`), config.defaultForm, true);
  const [hasCalculated, setHasCalculated] = usePersistentState<boolean>(userKey(username, `${config.key}Calculated`), false);
  const [showDetails, setShowDetails] = useState(false);
  const [resultCollapsed, setResultCollapsed] = useState(false);

  // ---- derived values (Angular: computed(...)) ----
  const numberFields = config.numberFields ?? [];
  const ownFields = [...config.questions.map((q) => q.field), ...numberFields.map((nf) => nf.field)];
  const answeredCount =
    ownFields.filter((f) => isFieldAnswered(config, form, f)).length +
    config.profileFields.filter((pf) => isProfileFieldAnswered(profile, pf)).length;
  const totalCount = ownFields.length + config.profileFields.length;
  const allFilled = answeredCount === totalCount;

  // computeTotal is cheap, so no useMemo needed. If it were expensive you'd write
  // useMemo(() => config.computeTotal(form, profile), [config, form, profile]).
  const total = config.computeTotal(form, profile);
  const tier = tierFor(config.tiers, total);

  // ---- effects (Angular: effect(...)) ----
  // Keep the results log's "latest" entry live while the result is on screen (no new history row).
  // The dependency array lists everything the effect reads; React re-runs it when any of them change.
  useEffect(() => {
    if (!hasCalculated) return;
    updateLatest(config.key, { total, tierKey: tier.key, tierLabel: tier.label });
  }, [hasCalculated, config.key, total, tier.key, tier.label, updateLatest]);

  // ---- actions (Angular: class methods) ----
  // useCallback keeps the same function identity between renders (handy when passing it down).
  const setField = useCallback(
    (field: string, value: string | number | null) => setForm((f) => ({ ...f, [field]: value })),
    [setForm],
  );

  const calculate = () => {
    // FIX vs Angular: triggerCalculate() didn't check anything itself (only the button was hidden).
    if (!allFilled) return;
    setHasCalculated(true);
    setShowDetails(false);
    record(config.key, { total, tierKey: tier.key, tierLabel: tier.label });
  };

  /** Resets this disease's own answers (profile fields are left alone) so the user can redo it. */
  const reassess = () => {
    setForm(config.defaultForm);
    setHasCalculated(false);
    setResultCollapsed(false);
    setShowDetails(false);
    // Angular also reset wizardIndex and re-snapshotted the profile fields here. In React that
    // happens automatically: the <Wizard> unmounts while the result is shown and mounts fresh now,
    // so its useState initializers run again.
  };

  return {
    config,
    form,
    profile,
    setField,
    isAnswered: (field: string) => isFieldAnswered(config, form, field),
    answeredCount,
    totalCount,
    allFilled,
    total,
    tier,
    hasCalculated,
    calculate,
    reassess,
    showDetails,
    toggleDetails: () => setShowDetails((v) => !v),
    resultCollapsed,
    toggleCollapse: () => setResultCollapsed((v) => !v),
  };
}

/** The object useAssessment returns — handy for typing props of components that receive it. */
export type AssessmentEngine = ReturnType<typeof useAssessment>;
