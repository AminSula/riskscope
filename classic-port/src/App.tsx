import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { RequireAuth } from './components/RequireAuth';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { AssessmentRoute } from './pages/AssessmentRoute';

/**
 * Angular: app.component.ts + app.config.ts (providers) + the ngSwitch over activeComponent.
 * React: providers are components that wrap the tree, and routes are declared as JSX.
 *
 *   /login                      LoginPage
 *   /                           HomePage          ┐
 *   /profile                    ProfilePage       ├ inside RequireAuth → AppShell
 *   /assessments/:key           AssessmentRoute   ┘
 */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div id="app" className="app-root">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                  <Route index element={<HomePage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="assessments/:key" element={<AssessmentRoute />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Route>
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
