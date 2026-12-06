import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Icon } from '../Icon';
import styles from './PageHeader.module.scss';

interface PageHeaderProps {
  title: string;
  intro?: string;
  icon?: string;
  /** Small line under the intro, e.g. "9 questions, about 3 minutes". */
  meta?: string;
  /** Show the "All checks" link back to the Checks page. */
  back?: boolean;
  /** Buttons on the right. */
  actions?: ReactNode;
}

// The title block at the top of a page
export function PageHeader({ title, intro, icon, meta, back = false, actions }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <header className={styles.header}>
      {back && (
        <Link to="/checks" className={`${styles.back} no-print`}>
          <Icon name="arrow-left" size={16} /> {t('nav.allChecks')}
        </Link>
      )}
      <div className={styles.row}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            <Icon name={icon} size={24} />
          </span>
        )}
        <h1 className={styles.title}>{title}</h1>
        {actions && <div className={`${styles.actions} no-print`}>{actions}</div>}
      </div>
      {intro && <p className={styles.intro}>{intro}</p>}
      {meta && (
        <p className={styles.meta}>
          <Icon name="clock" size={14} /> {meta}
        </p>
      )}
    </header>
  );
}
