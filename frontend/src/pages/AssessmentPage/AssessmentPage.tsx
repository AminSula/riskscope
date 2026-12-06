import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentConfig, AssessmentForm } from '../../models/assessment';
import { useAssessment } from '../../hooks/useAssessment';
import { Wizard } from '../../components/Wizard';
import { ResultPanel } from '../../components/ResultPanel';
import { PrintReport } from '../../components/PrintReport';
import { PageHeader } from '../../components/PageHeader';

// One page for every check: the questions first (intro, questions, review), then the saved result
export function AssessmentPage({ config }: { config: AssessmentConfig<AssessmentForm> }) {
  const { t } = useTranslation();
  const engine = useAssessment(config);
  const topRef = useRef<HTMLDivElement>(null);

  // When the result appears (or Take again starts over), jump to the top so the score is the first thing you see.
  // The main area is what scrolls; the window is reset too, in case a browser scrolls it anyway.
  useEffect(() => {
    topRef.current?.closest('main')?.scrollTo?.({ top: 0 });
    window.scrollTo?.({ top: 0 });
  }, [engine.hasCalculated]);

  return (
    <>
      <div className="no-print" ref={topRef}>
        <PageHeader
          back
          icon={config.icon}
          title={t(`assess.${config.key}.heading`)}
          intro={engine.hasCalculated || engine.latest ? undefined : t(`assess.${config.key}.intro`)}
        />

        {engine.hasCalculated ? <ResultPanel engine={engine} /> : <Wizard engine={engine} />}
      </div>

      {engine.hasCalculated && <PrintReport engine={engine} />}
    </>
  );
}
