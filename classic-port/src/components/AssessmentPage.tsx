import type { AssessmentConfig, AssessmentForm } from '../models/assessment';
import { useAssessment } from '../hooks/useAssessment';
import { moodForTier } from './Mascot';
import { Wizard } from './Wizard';
import { ScrollView } from './ScrollView';
import { ResultCard } from './ResultCard';

/**
 * One generic page for every assessment.
 *
 * Angular: four components (diabetes, cold, heart, hypertension), each with a .ts that created an
 * engine and a ~80-line .html template that was 90% identical. React leans on composition, so the
 * page is written once and each assessment is just a config object (see src/assessments/).
 */
export function AssessmentPage({ config }: { config: AssessmentConfig<AssessmentForm> }) {
  const engine = useAssessment(config);
  const mascotMood = engine.hasCalculated ? moodForTier(engine.tier.gaugeTier) : 'thinking';

  return (
    <div className="assessment">
      <h3>{config.heading}</h3>
      <p>{config.intro}</p>

      {engine.hasCalculated ? (
        <>
          <ScrollView engine={engine} mascotMood={mascotMood} />
          <ResultCard engine={engine} />
        </>
      ) : (
        <Wizard engine={engine} mascotMood={mascotMood} />
      )}
    </div>
  );
}
