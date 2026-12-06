import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { usePlan } from '../../hooks/usePlan';
import { MAX_WEEK_TIPS, useMyWeek } from '../../hooks/useMyWeek';
import { weekdayIndex } from '../../utils/week';
import { Icon } from '../../components/Icon';
import { SmoothHeight } from '../../components/SmoothHeight';
import styles from './HomePage.module.scss';

// Today's tips from "My week": tick one off when you did it. With none picked yet, offers the top tips.
export function TodayTips() {
  const { t } = useTranslation();
  const { tips } = usePlan();
  const week = useMyWeek();
  const today = weekdayIndex();
  const doneToday = week.chosen.filter((id) => week.done[id]?.includes(today)).length;
  const picking = week.chosen.length === 0;
  // Nothing picked yet: the three most urgent tips, each with an "Add to my week" button
  const suggested = tips.slice(0, MAX_WEEK_TIPS);

  return (
    <section className={styles.card} aria-labelledby="tips-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="tips-title">{t('home.tips.title')}</h2>
          <p>
            {tips.length === 0
              ? t('home.tips.none')
              : picking
                ? t('home.tips.pick', { count: MAX_WEEK_TIPS })
                : t('home.tips.body')}
          </p>
        </div>
        {tips.length > 0 && <Link to="/plan">{t('home.tips.openPlan')}</Link>}
      </div>

      {/* Ticking, adding or finishing tips grows and shrinks the card smoothly */}
      {(tips.length > 0 || !picking) && (
        <SmoothHeight innerClassName={styles.tipsBody}>
          {!picking && (
            <ul className={styles.tipList}>
              {week.chosen.map((id) => {
                const title = t(`plan.tips.${id}.title`);
                const done = week.done[id]?.includes(today) ?? false;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      className={done ? `${styles.tipTick} ${styles.tipDone}` : styles.tipTick}
                      aria-pressed={done}
                      aria-label={t('home.tips.markDone', { name: title })}
                      onClick={() => week.toggleDay(id, today)}
                    >
                      <span className={styles.tickBox} aria-hidden="true">
                        {done && <Icon name="check" size={14} />}
                      </span>
                      <span className={styles.tipText}>
                        <strong>{title}</strong>
                        <span>{t('plan.week.days', { count: week.done[id]?.length ?? 0 })}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {!picking && doneToday === week.chosen.length && <p className={styles.allDone}>{t('home.tips.allDone')}</p>}

          {picking && suggested.length > 0 && (
            <ul className={styles.tipList}>
              {suggested.map((tip) => (
                <li key={tip.id} className={styles.suggest}>
                  <span className={styles.suggestIcon} aria-hidden="true">
                    <Icon name={tip.icon} size={18} />
                  </span>
                  <span className={styles.tipText}>
                    <strong>{t(`plan.tips.${tip.id}.title`)}</strong>
                    <span>{t(`plan.areas.${tip.area}`)}</span>
                  </span>
                  {/* A round + like on the Plan page, so the tip title keeps its room on a phone */}
                  <button
                    type="button"
                    className={styles.addTip}
                    aria-label={t('plan.week.addOne', { name: t(`plan.tips.${tip.id}.title`) })}
                    title={t('plan.week.add')}
                    onClick={() => week.toggleTip(tip.id)}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SmoothHeight>
      )}
    </section>
  );
}
