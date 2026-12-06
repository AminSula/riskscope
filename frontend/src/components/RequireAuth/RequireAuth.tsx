import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { UserProfileProvider } from '../../context/UserProfileContext';
import { ResultsLogProvider } from '../../context/ResultsLogContext';
import { AssessmentAnswersProvider } from '../../context/AssessmentAnswersContext';
import { MyWeekProvider } from '../../context/MyWeekContext';

// Sends signed-out visitors to the login page; loads the user's data for everyone else
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  // key = username: another user gets fresh providers that load their own data
  return (
    <UserProfileProvider key={user.username}>
      <AssessmentAnswersProvider key={user.username}>
        <ResultsLogProvider key={user.username}>
          <MyWeekProvider key={user.username}>
            <Outlet />
          </MyWeekProvider>
        </ResultsLogProvider>
      </AssessmentAnswersProvider>
    </UserProfileProvider>
  );
}
