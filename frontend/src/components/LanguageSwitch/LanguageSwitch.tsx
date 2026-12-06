import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../context/PreferencesContext';
import { LANGUAGES, type Language } from '../../i18n';
import { Icon } from '../Icon';
import styles from './LanguageSwitch.module.scss';

// Short names on the switch
const SHORT: Record<Language, string> = { en: 'EN', sq: 'SHQ' };

// EN / SHQ switch with a globe that spins when the language changes
export function LanguageSwitch() {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferences();
  // Goes up on every switch; a new value restarts the globe's spin
  const [spins, setSpins] = useState(0);
  const index = Math.max(0, LANGUAGES.indexOf(language));

  // Changes the language and spins the globe
  const pick = (next: Language) => {
    if (next === language) return;
    setSpins((n) => n + 1);
    setLanguage(next);
  };

  return (
    <div className={styles.switch} role="group" aria-label={t('settings.language')}>
      <span key={spins} className={spins > 0 ? `${styles.globe} ${styles.spin}` : styles.globe} aria-hidden="true">
        <Icon name="globe" size={17} />
      </span>
      <div className={styles.track} style={{ '--count': LANGUAGES.length } as CSSProperties}>
        <span className={styles.thumb} style={{ transform: `translateX(${index * 100}%)` }} aria-hidden="true" />
        {LANGUAGES.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={language === l}
            // Starts with the visible "EN"/"SHQ", so voice control users can say what they see
            aria-label={`${SHORT[l]}, ${t(`languages.${l}`)}`}
            title={t(`languages.${l}`)}
            onClick={() => pick(l)}
          >
            {SHORT[l]}
          </button>
        ))}
      </div>
    </div>
  );
}
