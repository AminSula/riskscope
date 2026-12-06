import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { UserProfileProvider } from '../context/UserProfileContext';
import { ResultsLogProvider } from '../context/ResultsLogContext';

/**
 * Route guard. Angular: a `canActivate` guard (your Angular app didn't route, it just did
 * <app-login *ngIf="!auth.user()">). In React Router a guard is simply a layout route that
 * either redirects or renders <Outlet /> — the place where the matched child route appears.
 */
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Remember where they were going, so the login page can send them back there.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // The per-user providers live *inside* the guard, keyed by username.
  // `key` is React's "this is a different thing now" switch: when the username changes, React throws
  // away these providers and their state and mounts fresh ones, which load the new user's data.
  // Angular services are app-wide singletons, so there was no equivalent (and no per-user data).
  return (
    <UserProfileProvider key={user.username} username={user.username}>
      <ResultsLogProvider key={user.username} username={user.username}>
        <Outlet />
      </ResultsLogProvider>
    </UserProfileProvider>
  );
}
