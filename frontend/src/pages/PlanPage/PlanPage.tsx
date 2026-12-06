import { useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { usePlan } from '../../hooks/usePlan';
import { MAX_WEEK_TIPS, useMyWeek } from '../../hooks/useMyWeek';
import { TIER_COLOR } from '../../utils/tier';
import { weekdayIndex } from '../../utils/week';
import { weekdayNames } from '../../utils/date';
import type { PlanArea, PlanReason, PlanTip } from '../../utils/plan';
import { PageHeader } from '../../components/PageHeader';
import { Icon } from '../../components/Icon';
import { Collapse } from '../../components/Collapse';
import { SmoothHeight } from '../../components/SmoothHeight';
import styles from './PlanPage.module.scss';

/** The three areas, each with its tab icon. */
const AREAS: { area: PlanArea; icon: string }[] = [
  { area: 'move', icon: 'walk' },
  { area: 'eat', icon: 'salad' },
  { area: 'habits', icon: 'refresh' },
];

/** How many of the most urgent tips get a star. */
const TOP_COUNT = 3;

// "My week" first, then a short list of tips picked from your results, one area at a time
export function PlanPage() {
  const { t, i18n } = useTranslation();
  const { taken, allGood, tips } = usePlan();
  const week = useMyWeek();
  const areas = AREAS.filter(({ area }) => tips.some((tip) => tip.area === area));
  // The tab starts on the area of the most urgent tip
  const [tab, setTab] = useState<PlanArea>(tips[0]?.area ?? 'move');
  const [openId, setOpenId] = useState<string | null>(null);

  const top = new Set(tips.slice(0, TOP_COUNT).map((tip) => tip.id));
  const active = areas.some((a) => a.area === tab) ? tab : (areas[0]?.area ?? 'move');
  const listed = tips.filter((tip) => tip.area === active);
  const highCount = taken.filter((r) => r.tier === 'high').length;

  // The small label naming why a tip was picked
  const reasonChip = (r: PlanReason, i: number) => {
    if (r.kind !== 'check')
      return (
        <span key={`${r.kind}-${i}`} className={styles.reason}>
          {t(`plan.reasons.${r.kind}`)}
        </span>
      );
    const c = TIER_COLOR[r.tier];
    return (
      <span key={`${r.key}-${i}`} className={styles.reason} style={{ color: c.strong, background: c.soft }}>
        {t(`assess.${r.key}.name`)}
      </span>
    );
  };

  // One tip row: tap the title to open its text, tap + to add it to your week
  const tipRow = (tip: PlanTip) => {
    const added = week.chosen.includes(tip.id);
    const isOpen = openId === tip.id;
    const title = t(`plan.tips.${tip.id}.title`);
    const bodyId = `tip-${tip.id}`;
    return (
      <li key={tip.id} className={styles.tip}>
        <div className={styles.tipRow}>
          <button
            type="button"
            className={styles.tipToggle}
            aria-expanded={isOpen}
            aria-controls={bodyId}
            onClick={() => setOpenId(isOpen ? null : tip.id)}
          >
            <span className={styles.tipIcon} aria-hidden="true">
              <Icon name={tip.icon} size={18} />
            </span>
            <span className={styles.tipTitle}>{title}</span>
            {top.has(tip.id) && (
              <span className={styles.star} title={t('plan.top')}>
                <Icon name="star" size={14} />
                <span className="visually-hidden">{t('plan.top')}</span>
              </span>
            )}
          </button>
          <button
            type="button"
            className={added ? `${styles.add} ${styles.added}` : styles.add}
            aria-pressed={added}
            aria-label={t(added ? 'plan.week.remove' : 'plan.week.addOne', { name: title })}
            title={!added && week.full ? t('plan.week.full', { count: MAX_WEEK_TIPS }) : undefined}
            disabled={!added && week.full}
            onClick={() => week.toggleTip(tip.id)}
          >
            <Icon name={added ? 'check' : 'plus'} size={16} />
          </button>
        </div>
        {/* The text slides open under the title */}
        <Collapse open={isOpen} id={bodyId} className={styles.tipBody}>
          <p>{t(`plan.tips.${tip.id}.text`)}</p>
          {tip.reasons.length > 0 && <div className={styles.reasons}>{tip.reasons.map(reasonChip)}</div>}
          {tip.doctor && (
            <p className={styles.doctorNote}>
              <Icon name="stethoscope" size={14} />
              {t('plan.doctorNote')}
            </p>
          )}
        </Collapse>
      </li>
    );
  };

  if (taken.length === 0 && tips.length === 0) {
    return (
      <>
        <PageHeader icon="salad" title={t('plan.title')} intro={t('plan.intro')} />
        <div className={styles.empty}>
          <Icon name="salad" size={28} />
          <p>{t('plan.empty')}</p>
          <Link to="/checks" className="btn btn--primary">
            {t('history.pickCheck')}
          </Link>
        </div>
      </>
    );
  }

  const days = weekdayNames(i18n.language);
  const today = weekdayIndex();

  // Arrow keys move between the area tabs, like other tab lists
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = areas.findIndex((a) => a.area === active);
    const next = areas[(i + (e.key === 'ArrowRight' ? 1 : areas.length - 1)) % areas.length];
    setTab(next.area);
    setOpenId(null);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-area="${next.area}"]`)?.focus();
  };

  return (
    <>
      <PageHeader icon="salad" title={t('plan.title')} intro={t('plan.intro')} />

      {/* High results: the doctor note goes on top as a banner so it isn't missed */}
      {highCount > 0 && (
        <p className={styles.banner} role="note">
          <Icon name="stethoscope" size={18} />
          <span>{t('plan.doctorHigh', { count: highCount })}</span>
        </p>
      )}

      <div className={styles.layout}>
        {/* First on a phone; on a wide screen it moves to the right and stays in view */}
        <aside className={styles.week} aria-labelledby="my-week">
          <h2 id="my-week">{t('plan.week.title')}</h2>
          {/* Adding or removing a tip grows and shrinks the card smoothly */}
          <SmoothHeight>
            {week.chosen.length === 0 ? (
              <p className={styles.weekEmpty}>{t('plan.week.empty', { count: MAX_WEEK_TIPS })}</p>
            ) : (
              <>
                <p className={styles.weekSub}>{t('plan.week.body')}</p>
                <ul className={styles.weekList}>
                  {week.chosen.map((id) => {
                    const ticked = week.done[id] ?? [];
                    const title = t(`plan.tips.${id}.title`);
                    return (
                      <li key={id}>
                        <div className={styles.weekRow}>
                          <span className={styles.weekTitle}>{title}</span>
                          <span className={styles.weekCount}>{ticked.length}/7</span>
                          <button
                            type="button"
                            className={`icon-button ${styles.weekRemove}`}
                            aria-label={t('plan.week.remove', { name: title })}
                            onClick={() => week.toggleTip(id)}
                          >
                            <Icon name="close" size={16} />
                          </button>
                        </div>
                        <div className={styles.days} role="group" aria-label={title}>
                          {days.narrow.map((d, i) => (
                            <button
                              key={i}
                              type="button"
                              className={[styles.day, ticked.includes(i) && styles.dayDone, i === today && styles.today]
                                .filter(Boolean)
                                .join(' ')}
                              aria-pressed={ticked.includes(i)}
                              aria-label={days.long[i]}
                              // Days still to come can't be ticked yet
                              disabled={i > today}
                              onClick={() => week.toggleDay(id, i)}
                            >
                              {ticked.includes(i) ? <Icon name="check" size={13} /> : d}
                            </button>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {/* Full week: say so here, since the greyed + buttons can't explain it on a phone */}
                {week.full && <p className={styles.weekFull}>{t('plan.week.full', { count: MAX_WEEK_TIPS })}</p>}
              </>
            )}
          </SmoothHeight>
        </aside>

        <section className={styles.tipsCol} aria-labelledby="plan-tips">
          <h2 id="plan-tips" className={styles.heading}>
            {t('plan.tipsTitle')}
          </h2>
          {allGood && <p className={styles.allGood}>{t('plan.allGood')}</p>}

          <div
            className={`segmented ${styles.tabs}`}
            role="tablist"
            aria-label={t('plan.tipsTitle')}
            onKeyDown={onTabKey}
          >
            {areas.map(({ area, icon }) => (
              <button
                key={area}
                type="button"
                role="tab"
                id={`plan-tab-${area}`}
                data-area={area}
                aria-selected={active === area}
                aria-controls="plan-panel"
                tabIndex={active === area ? 0 : -1}
                onClick={() => {
                  setTab(area);
                  setOpenId(null);
                }}
              >
                <Icon name={icon} size={15} />
                <span>{t(`plan.areas.${area}`)}</span>
              </button>
            ))}
          </div>

          <div role="tabpanel" id="plan-panel" aria-labelledby={`plan-tab-${active}`}>
            {/* The panel grows or shrinks smoothly to the new tab's list; key: the rows fade in again */}
            <SmoothHeight className={styles.tipsBox}>
              <ul className={styles.tips} key={active}>
                {listed.map(tipRow)}
              </ul>
            </SmoothHeight>
          </div>

          {highCount === 0 && (
            <p className={styles.doctor} role="note">
              <Icon name="stethoscope" size={16} />
              <span>{t('plan.doctor')}</span>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
