import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { PreferencesProvider } from './context/PreferencesContext';
import { AuthProvider } from './context/AuthContext';
import { RequireAuth } from './components/RequireAuth';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';

// The other pages load the first time they are opened, so the app starts faster on a phone.
// (Angular: loadComponent in the routes.) AppShell shows a placeholder while one loads.
const ChecksPage = lazy(() => import('./pages/ChecksPage').then((m) => ({ default: m.ChecksPage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const PlanPage = lazy(() => import('./pages/PlanPage').then((m) => ({ default: m.PlanPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const AssessmentRoute = lazy(() => import('./pages/AssessmentPage').then((m) => ({ default: m.AssessmentRoute })));

/**
 * The app's providers and pages:
 *   /login               LoginPage
 *   /                    HomePage         ┐
 *   /checks              ChecksPage       │
 *   /history             HistoryPage      │
 *   /plan                PlanPage         │
 *   /profile             ProfilePage      ├ signed in only, inside the sidebar layout
 *   /settings            SettingsPage     │
 *   /assessments/:key    AssessmentRoute  ┘
 */
export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route index element={<HomePage />} />
                <Route path="checks" element={<ChecksPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="plan" element={<PlanPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="assessments/:key" element={<AssessmentRoute />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </PreferencesProvider>
  );
}
