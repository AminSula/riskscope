import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../context/PreferencesContext';
import styles from './ThemeToggle.module.scss';

// Light/dark button: the sun's rays pull in as the moon swings round, and the new theme spreads out from the button
export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = usePreferences();
  const label = t(theme === 'dark' ? 'settings.toLight' : 'settings.toDark');

  // Starts the switch from the middle of the button
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    toggleTheme({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <button
      type="button"
      className={`icon-button ${styles.toggle}`}
      data-theme={theme}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Sun: shown in the dark theme (press it to go light) */}
        <g className={styles.sun}>
          <circle className={styles.core} cx="12" cy="12" r="4" />
          <path
            className={styles.rays}
            d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
          />
        </g>
        {/* Moon: shown in the light theme (press it to go dark) */}
        <path className={styles.moon} d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
      </svg>
    </button>
  );
}
