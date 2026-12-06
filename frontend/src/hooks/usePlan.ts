import { useTranslation } from 'react-i18next';
import { ASSESSMENTS } from '../assessments';
import { useSavedResults } from './useSavedResults';
import { useUserProfile } from '../context/UserProfileContext';
import { buildPlan, keepUpTips } from '../utils/plan';

export function usePlan() {
  const { t } = useTranslation();
  const results = useSavedResults();
  const { profile, bmi } = useUserProfile();

  const taken = ASSESSMENTS.flatMap((a) => {
    const tier = results[a.key]?.result?.tier;
    return tier ? [{ key: a.key, tier: tier.gaugeTier, label: t(`assess.${a.key}.tiers.${tier.key}`) }] : [];
  });
  const picked = buildPlan(taken, profile, bmi);
  const flagged = taken.filter((r) => r.tier !== 'low');
  const allGood = taken.length > 0 && flagged.length === 0;
  const tips = allGood ? [...picked, ...keepUpTips().filter((k) => !picked.some((p) => p.id === k.id))] : picked;
  return { taken, flagged, allGood, tips };
}
