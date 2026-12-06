import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { DueCheck } from '../../utils/reminders';
import type { SoonCheck } from '../../utils/dashboard';
import { nudgeText } from '../../utils/date';
import { useResultsLog } from '../../context/ResultsLogContext';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.scss';

interface DueListProps {
  due: DueCheck[];
  soon: SoonCheck[];
  reminders: boolean;
}

export function DueList({ due, soon, reminders }: DueListProps) {
  const { t } = useTranslation();
  const { log } = useResultsLog();

  if (!reminders) {
    return (
      <p className={styles.dueOff}>
        <Icon name="bell" size={16} />
        {t('home.due.remindersOff')} <Link to="/settings">{t('home.due.turnOn')}</Link>
      </p>
    );
  }
  if (due.length === 0 && soon.length === 0) return null;

  const row = (key: string, icon: string, when: string, late: boolean) => (
    <li key={key} className={styles.dueRow}>
      <span className={late ? `${styles.dueIcon} ${styles.dueLate}` : styles.dueIcon} aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <span className={styles.dueText}>
        <strong>{t(`assess.${key}.name`)}</strong>
        <span>
          <span className={late ? styles.dueWhenLate : undefined}>{when}</span>
          {log[key]?.latest && ` · ${nudgeText(log[key].latest.at, t)}`}
        </span>
      </span>
      <Link to={`/assessments/${key}`} className="btn btn--small">
        {t('home.due.recheck')}
      </Link>
    </li>
  );

  return (
    <div className={styles.dueBlock}>
      <h3 className={styles.dueTitle}>
        {t('home.due.title')}
        {due.length > 0 && <span className={styles.count}>{due.length}</span>}
      </h3>
      <ul className={styles.dueList}>
        {due.map((d) => {
          const late = d.days - (d.config.recheckDays ?? 0);
          return row(
            d.config.key,
            d.config.icon,
            late > 0 ? t('home.due.overdue', { count: late }) : t('home.due.dueToday'),
            true,
          );
        })}
        {soon.map((s) => row(s.config.key, s.config.icon, t('home.due.soon', { count: s.daysLeft }), false))}
      </ul>
    </div>
  );
}
