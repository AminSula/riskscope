import { Navigate, useParams } from 'react-router';
import { ASSESSMENTS_BY_KEY } from '../assessments';
import { AssessmentPage } from '../components/AssessmentPage';
import { PageHeader } from '../components/PageHeader';

/** /assessments/:key — looks up the config from the URL. Unknown key → back home. */
export function AssessmentRoute() {
  // Angular: ActivatedRoute.paramMap. React Router: useParams().
  const { key = '' } = useParams();
  const config = ASSESSMENTS_BY_KEY[key];
  if (!config) return <Navigate to="/" replace />;

  return (
    <>
      <PageHeader title={config.name} />
      {/* IMPORTANT: key={config.key}. Going from /assessments/cold to /assessments/heart renders the
          *same* <AssessmentPage> in the same spot, so React would keep its state (the cold answers!)
          and only swap the props. A different key forces a fresh instance with its own state. */}
      <AssessmentPage key={config.key} config={config} />
    </>
  );
}
