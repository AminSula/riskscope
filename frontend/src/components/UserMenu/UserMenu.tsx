import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../Icon';
import { usePresence } from '../../hooks/usePresence';
import styles from './UserMenu.module.scss';

// The user row at the bottom of the sidebar. It opens a small menu with settings and log out.
export function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  // Stays on screen while it fades out after closing
  const menu = usePresence(open);

  // Clicking outside or pressing Escape closes the menu
  useEffect(() => {
    if (!open) return;
    // Closes when the click lands outside the menu
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    // Closes on Escape
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={styles.box} ref={boxRef}>
      {menu.mounted && (
        <div
          className={menu.closing ? `${styles.menu} ${styles.closing}` : styles.menu}
          id={menuId}
          role="group"
          aria-label={t('menu.label')}
          inert={menu.closing}
        >
          <Link to="/settings" className={styles.item} onClick={() => setOpen(false)}>
            <Icon name="settings" size={18} />
            {t('nav.settings')}
          </Link>
          <button type="button" className={styles.item} onClick={logout}>
            <Icon name="logout" size={18} />
            {t('nav.logout')}
          </button>
        </div>
      )}

      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.avatar} aria-hidden="true">
          {user?.username.charAt(0).toUpperCase()}
        </span>
        <span className={styles.name}>
          {user?.username}
          <span className="visually-hidden">, {t('menu.label')}</span>
        </span>
        <span className={open ? `${styles.chevron} ${styles.up}` : styles.chevron} aria-hidden="true">
          <Icon name="chevron-up" size={16} />
        </span>
      </button>
    </div>
  );
}
