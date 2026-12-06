import type { ReactNode } from 'react';
import type { AssessmentEngine } from '../hooks/useAssessment';
import { ScoreGauge } from './ScoreGauge';

/**
 * The floating result panel: gauge, Reassess / Collapse, and the assessment's own advice.
 * Angular: the panel markup was repeated in every disease template; the per-disease part was the
 * ngSwitch over tierKey. Here the panel is shared and each assessment supplies only its <Advice>.
 */
export function ResultCard({ engine }: { engine: AssessmentEngine }) {
  const { config, total, tier, form, profile } = engine;
  const { Advice } = config;

  // A "render helper" handed to Advice so every assessment gets the same Detailed advice toggle.
  const details = (content: ReactNode) => (
    <div style={{ marginTop: '0.75rem' }}>
      <button type="button" className="link-button" aria-expanded={engine.showDetails} onClick={engine.toggleDetails}>
        Detailed advice
      </button>
      {engine.showDetails && <div className="advice-details">{content}</div>}
    </div>
  );

  return (
    <section className="result card" aria-live="polite">
      <div className="result__header">
        <h4>{config.resultTitle}</h4>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="result__collapse-btn" onClick={engine.reassess}>
            Reassess
          </button>
          <button type="button" className="result__collapse-btn" aria-expanded={!engine.resultCollapsed} onClick={engine.toggleCollapse}>
            {engine.resultCollapsed ? 'Expand' : 'Collapse'}
          </button>
        </div>
      </div>

      <ScoreGauge value={total} max={config.maxScore} tier={tier.gaugeTier} tierLabel={tier.label} />

      {!engine.resultCollapsed && (
        <div style={{ marginTop: '0.75rem' }}>
          <div className="result-text">
            <Advice total={total} tierKey={tier.key} form={form} profile={profile} details={details} />
          </div>
          {config.footnote && <div className="result-note">{config.footnote}</div>}
        </div>
      )}
    </section>
  );
}
