import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { Focus, SoonCheck } from '../../utils/dashboard';
import type { DueCheck } from '../../utils/reminders';
import { Icon } from '../../components/Icon';
import { DueList } from './DueChecks';
import styles from './HomePage.module.scss';

interface TodayCardProps {
  focus: Focus;
  tipsDone: number;
  tipsTotal: number;
  due: DueCheck[];
  soon: SoonCheck[];
  reminders: boolean;
}

const TONE: Record<Focus['reason'], string> = {
  due: styles.toneModerate,
  high: styles.toneHigh,
  moderate: styles.toneModerate,
  new: styles.toneBrand,
  allGood: styles.toneLow,
};

export function TodayCard({ focus, tipsDone, tipsTotal, due, soon, reminders }: TodayCardProps) {
  const { t } = useTranslation();
  const { config, reason } = focus;
  const otherDue = due.filter((d) => d.config.key !== config.key);
  const otherSoon = soon.filter((s) => s.config.key !== config.key);

  return (
    <section className={styles.today} aria-labelledby="today-title">
      <div className={styles.todayMain}>
        <span className={styles.todayIcon} aria-hidden="true">
          <Icon name={config.icon} size={28} />
        </span>
        <div className={styles.todayText}>
          <p className="eyebrow">{t('home.focus.title')}</p>
          <h2 id="today-title">{t(`assess.${config.key}.name`)}</h2>
          <span className={`${styles.focusLabel} ${TONE[reason]}`}>
            {reason === 'due' && <Icon name="bell" size={13} />}
            {t(`home.focus.label.${reason}`)}
          </span>
          <p className={styles.todayBody}>{t(`home.focus.body.${reason}`, { count: focus.days ?? 0 })}</p>
        </div>
        <div className={styles.todayActions}>
          <Link to={`/assessments/${config.key}`} className="btn btn--primary">
            {t(`home.focus.action.${reason}`)}
            <Icon name="arrow-right" size={18} />
          </Link>
          {tipsTotal > 0 && (
            <p className={styles.tipsToday}>
              <Icon name={tipsDone === tipsTotal ? 'check' : 'list'} size={14} />
              {t('home.focus.tipsToday', { count: tipsTotal, done: tipsDone })}
            </p>
          )}
        </div>
      </div>
      <DueList due={otherDue} soon={otherSoon} reminders={reminders} />
    </section>
  );
}
