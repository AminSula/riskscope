import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ASSESSMENTS } from '../assessments';

/** Sidebar + main area. Child routes render where <Outlet /> is (Angular: <router-outlet>). */
export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  // Whenever the route changes: close the mobile sidebar and scroll back to the top.
  // FIX vs Angular: <main> is the scrolling element and it's never re-created, so opening a new
  // page kept the previous page's scroll position.
  useEffect(() => {
    setSidebarOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  // NavLink passes { isActive } so we can style the current page (Angular: routerLinkActive).
  return (
    <div className="app-shell">
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-top">
          <div className="header-top">
            <h3>Categories</h3>
            <button type="button" className="theme-toggle" onClick={toggle}>
              {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>

          <nav className="sidebar-list">
            {/* `end` = only active on exactly "/", not on every page that starts with "/". */}
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/profile">Your Profile</NavLink>
            <div className="sidebar-spacer" />
            {ASSESSMENTS.map((a) => (
              <NavLink key={a.key} to={`/assessments/${a.key}`}>
                {a.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-label">Signed in as</div>
            <div className="user-row">
              <strong className="user-name">{user?.username}</strong>
              <button type="button" className="logout-btn" onClick={logout}>
                Log out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <button type="button" className="hamburger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
        ☰
      </button>

      <main ref={mainRef}>
        <Outlet />
      </main>
    </div>
  );
}
