import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentConfig, AssessmentForm } from '../../models/assessment';
import { useAssessment } from '../../hooks/useAssessment';
import { Wizard } from '../../components/Wizard';
import { ResultPanel } from '../../components/ResultPanel';
import { PrintReport } from '../../components/PrintReport';
import { PageHeader } from '../../components/PageHeader';

export function AssessmentPage({ config }: { config: AssessmentConfig<AssessmentForm> }) {
  const { t } = useTranslation();
  const engine = useAssessment(config);
  const topRef = useRef<HTMLDivElement>(null);

  // Jump to the top when the result appears; the main area and the window are both reset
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
