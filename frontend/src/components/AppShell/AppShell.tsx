import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDueChecks } from '../../hooks/useDueChecks';
import { useOnline } from '../../hooks/useOnline';
import { usePresence } from '../../hooks/usePresence';
import { Icon } from '../Icon';
import { Logo } from '../Logo';
import { UserMenu } from '../UserMenu';
import { QuickToggles } from '../QuickToggles';
import { Loading } from '../Loading';
import styles from './AppShell.module.scss';

const DRAWER_QUERY = '(max-width: 900px)';

function useIsDrawer() {
  const [drawer, setDrawer] = useState(() => window.matchMedia?.(DRAWER_QUERY).matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.(DRAWER_QUERY);
    if (!query) return;
    const onChange = () => setDrawer(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return drawer;
}

export function AppShell() {
  const { t } = useTranslation();
  const dueCount = useDueChecks().length;
  const online = useOnline();
  const [menuOpen, setMenuOpen] = useState(false);
  const scrim = usePresence(menuOpen);
  const { pathname } = useLocation();
  const checksActive = pathname === '/checks' || pathname.startsWith('/assessments/');
  const mainRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null);
  const isDrawer = useIsDrawer();
  // A closed drawer is off-screen: it must not take keyboard focus either
  const hidden = isDrawer && !menuOpen;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Opening the drawer moves focus into it; closing it gives focus back to the menu button
  useEffect(() => {
    if (menuOpen) closeButtonRef.current?.focus();
    else if (wasOpen.current) menuButtonRef.current?.focus();
    wasOpen.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  // Slides the highlight behind the active link
  useLayoutEffect(() => {
    const place = () => {
      const active = navRef.current?.querySelector<HTMLElement>('a[aria-current="page"]');
      setIndicator(active ? { top: active.offsetTop, height: active.offsetHeight } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [pathname, t]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const link = (to: string, icon: string, label: string, active?: boolean, badge = 0) => {
    const inner = (
      <>
        <Icon name={icon} size={18} />
        <span className={styles.linkText}>{label}</span>
        {badge > 0 && (
          <span className={styles.badge} title={t('reminders.due')}>
            {badge}
          </span>
        )}
      </>
    );
    if (active === undefined) {
      return (
        <NavLink to={to} end={to === '/'} className={styles.link}>
          {inner}
        </NavLink>
      );
    }
    return (
      <Link to={to} className={styles.link} aria-current={active ? 'page' : undefined}>
        {inner}
      </Link>
    );
  };

  return (
    <div className={styles.shell}>
      <header className={`${styles.topbar} no-print`}>
        <Logo size={26} />
        <div className={styles.topbarEnd}>
          <QuickToggles />
          <button
            type="button"
            className="icon-button"
            ref={menuButtonRef}
            aria-label={t('nav.openMenu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </header>

      <aside
        className={`${styles.sidebar} ${menuOpen ? styles.open : ''} no-print`}
        aria-label={t('nav.main')}
        inert={hidden}
      >
        <div className={styles.sidebarHead}>
          <Logo size={28} />
          <button
            type="button"
            className={`icon-button ${styles.close}`}
            ref={closeButtonRef}
            aria-label={t('nav.closeMenu')}
            onClick={() => setMenuOpen(false)}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <nav className={styles.nav} ref={navRef}>
          {indicator && (
            <span
              className={styles.indicator}
              style={{ transform: `translateY(${indicator.top}px)`, height: indicator.height }}
            />
          )}
          {link('/', 'home', t('nav.home'))}
          {link('/checks', 'grid', t('nav.checks'), checksActive, dueCount)}
          {link('/history', 'history', t('nav.history'))}
          {link('/plan', 'salad', t('nav.plan'))}
          {link('/profile', 'user', t('nav.profile'))}
        </nav>

        <div className={styles.foot}>
          <UserMenu />
        </div>
      </aside>

      {scrim.mounted && (
        <div
          className={scrim.closing ? `${styles.scrim} ${styles.scrimClosing}` : styles.scrim}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className={styles.main} ref={mainRef}>
        <QuickToggles className={`${styles.quick} no-print`} />
        {!online && (
          <p className={`${styles.offline} no-print`} role="status">
            <Icon name="wifi-off" size={16} /> {t('offline.banner')}
          </p>
        )}
        <div className={`${styles.mainInner} page-enter`} key={pathname}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
