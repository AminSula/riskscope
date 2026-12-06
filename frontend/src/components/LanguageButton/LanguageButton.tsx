import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../context/PreferencesContext';
import { LANGUAGES } from '../../i18n';
import styles from './LanguageButton.module.scss';

// A globe button that switches to the other language. The globe turns on its axis as it does.
export function LanguageButton() {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferences();
  // Goes up on every switch; a new value restarts the turn
  const [spins, setSpins] = useState(0);
  // The language after this one in the list (with two languages: the other one)
  const next = LANGUAGES[(LANGUAGES.indexOf(language) + 1) % LANGUAGES.length];
  const label = t('menu.toLanguage', { name: t(`languages.${next}`) });

  // Changes the language and turns the globe
  const onClick = () => {
    setSpins((n) => n + 1);
    setLanguage(next);
  };

  return (
    <button type="button" className={`icon-button ${styles.button}`} onClick={onClick} aria-label={label} title={label}>
      {/* key: a new svg on every switch, so the animation plays again */}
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
        {/* Two lines of longitude that sweep across, like a globe given a flick */}
        <ellipse className={styles.meridian} cx="12" cy="12" rx="9" ry="9" />
        <ellipse className={`${styles.meridian} ${styles.second}`} cx="12" cy="12" rx="9" ry="9" />
      </svg>
    </button>
  );
}
