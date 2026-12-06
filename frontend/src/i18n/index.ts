import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { sq } from './sq';
import { loadJSON } from '../utils/storage';

export type Language = 'en' | 'sq';
export const LANGUAGES: Language[] = ['en', 'sq'];
export const LANG_KEY = 'lang';

// The saved language, or the browser's if it's Albanian, otherwise English
export function initialLanguage(): Language {
  const saved = loadJSON<string | null>(LANG_KEY, null);
  if (saved === 'en' || saved === 'sq') return saved;
  return navigator.language?.toLowerCase().startsWith('sq') ? 'sq' : 'en';
}

// Sets up i18next with both languages bundled in (no loading, works offline)
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, sq: { translation: sq } },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes text
  returnNull: false,
});

document.documentElement.lang = i18n.language;

export default i18n;
