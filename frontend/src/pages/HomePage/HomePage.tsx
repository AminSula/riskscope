import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { ASSESSMENTS } from '../../assessments';
import { useDashboard } from '../../hooks/useDashboard';
import { useMyWeek } from '../../hooks/useMyWeek';
import { weekdayIndex } from '../../utils/week';
import { formatLongDay } from '../../utils/date';
import { CheckList, CheckRow } from '../../components/CheckRow';
import { TodayCard } from './TodayCard';
import { RiskOverview } from './RiskOverview';
import { TodayTips } from './TodayTips';
import { OverallTrend } from './OverallTrend';
import { WelcomeCard } from './WelcomeCard';
import styles from './HomePage.module.scss';

function greetingKey(now = new Date()) {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'home.morning';
  if (h >= 12 && h < 18) return 'home.afternoon';
  return 'home.evening';
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { taken, untaken, due, soon, reminders, focus } = useDashboard();
  const week = useMyWeek();
  const today = weekdayIndex();
  const tipsDone = week.chosen.filter((id) => week.done[id]?.includes(today)).length;

  const header = (
    <header className={styles.hello}>
      <p className="eyebrow">{formatLongDay(new Date(), i18n.language)}</p>
      <h1>{t(greetingKey(), { name: user?.username })}</h1>
      {taken.length > 0 && <p className={styles.lead}>{t('home.lead')}</p>}
    </header>
  );

  if (taken.length === 0) {
    return (
      <div>
        {header}
        <div className={styles.welcomeLayout}>
          <WelcomeCard first={untaken[0] ?? ASSESSMENTS[0]} />
          <section aria-labelledby="home-next">
            <div className={styles.sectionHead}>
              <h2 id="home-next">{t('home.startWith')}</h2>
              <Link to="/checks">{t('home.allChecks', { count: ASSESSMENTS.length })}</Link>
            </div>
            <CheckList>
              {untaken.slice(1, 4).map((a) => (
                <li key={a.key}>
                  <CheckRow config={a} />
                </li>
              ))}
            </CheckList>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div>
      {header}
      {focus && (
        <TodayCard
          focus={focus}
          tipsDone={tipsDone}
          tipsTotal={week.chosen.length}
          due={due}
          soon={soon}
          reminders={reminders}
        />
      )}
      <div className={styles.board}>
        <div className={styles.boardTips}>
          <TodayTips />
        </div>
        <div className={styles.boardOverview}>
          <RiskOverview />
        </div>
        <div className={styles.boardTrend}>
          <OverallTrend />
        </div>
      </div>
    </div>
  );
}
