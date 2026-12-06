import { Navigate, useParams } from 'react-router';
import { ASSESSMENTS_BY_KEY } from '../../assessments';
import { AssessmentPage } from './AssessmentPage';

// /assessments/:key: finds the check from the URL (unknown ones go home)
export function AssessmentRoute() {
  const { key = '' } = useParams();
  const config = ASSESSMENTS_BY_KEY[key];
  if (!config) return <Navigate to="/" replace />;
  // A different key gives each check its own fresh page state
  return <AssessmentPage key={config.key} config={config} />;
}
