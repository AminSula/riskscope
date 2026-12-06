import { useTranslation } from 'react-i18next';
import { LanguageButton } from '../LanguageButton';
import { ThemeToggle } from '../ThemeToggle';
import styles from './QuickToggles.module.scss';

// The language globe and the light/dark button side by side, for the top of every page
export function QuickToggles({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div
      className={className ? `${styles.quick} ${className}` : styles.quick}
      role="group"
      aria-label={t('menu.quick')}
    >
      <LanguageButton />
      <ThemeToggle />
    </div>
  );
}
