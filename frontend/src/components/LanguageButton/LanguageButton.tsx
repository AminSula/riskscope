import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../context/PreferencesContext';
import { LANGUAGES } from '../../i18n';
import styles from './LanguageButton.module.scss';

export function LanguageButton() {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferences();
  const [spins, setSpins] = useState(0);
  const next = LANGUAGES[(LANGUAGES.indexOf(language) + 1) % LANGUAGES.length];
  const label = t('menu.toLanguage', { name: t(`languages.${next}`) });

  const onClick = () => {
    setSpins((n) => n + 1);
    setLanguage(next);
  };

  return (
    <button type="button" className={`icon-button ${styles.button}`} onClick={onClick} aria-label={label} title={label}>
      <svg
        key={spins}
        className={spins > 0 ? `${styles.globe} ${styles.turn}` : styles.globe}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <ellipse className={styles.meridian} cx="12" cy="12" rx="9" ry="9" />
        <ellipse className={`${styles.meridian} ${styles.second}`} cx="12" cy="12" rx="9" ry="9" />
      </svg>
    </button>
  );
}
