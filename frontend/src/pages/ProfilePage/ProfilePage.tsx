import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ALL_PROFILE_FIELDS } from '../../models/profile-field';
import { RANGES, isInRange, type NumberRange, type UserProfile } from '../../models/user-profile';
import { ASSESSMENTS, ASSESSMENTS_BY_KEY } from '../../assessments';
import { DraftProfileProvider, useUserProfile } from '../../context/UserProfileContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useAssessmentAnswers } from '../../context/AssessmentAnswersContext';
import { factQuestions, factValue, type FactQuestion } from '../../utils/facts';
import { bmiCategory } from '../../utils/bmi';
import { optionLabel, profileValue, questionPrompt } from '../../i18n/texts';
import { ProfileFieldInput } from '../../components/ProfileFieldInput';
import { OptionTile } from '../../components/OptionTile';
import { PageHeader } from '../../components/PageHeader';
import { Icon } from '../../components/Icon';
import { SmoothHeight } from '../../components/SmoothHeight';
import styles from './ProfilePage.module.scss';

const FACTS = factQuestions(ASSESSMENTS);

const FACT_GROUPS = ASSESSMENTS.map((config) => ({
  check: config.key,
  items: FACTS.filter((f) => f.check === config.key),
})).filter((g) => g.items.length > 0);

const WIDE = '(min-width: 768px)';

type Section = 'about' | 'background';

function isWide(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(WIDE).matches;
}

function emptyOrValid(value: number | null, range: NumberRange): boolean {
  return value === null || isInRange(value, range);
}

export function ProfilePage() {
  const { t } = useTranslation();
  const { profile, bmi, replace } = useUserProfile();
  const { units } = usePreferences();
  const { answers, update: updateAnswers } = useAssessmentAnswers();
  const [backgroundOpen, setBackgroundOpen] = useState(isWide);
  const [editing, setEditing] = useState<Section | null>(null);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const answeredFacts = FACTS.filter(({ question }) => factValue(question, profile) !== undefined).length;
  const bmiCat = bmiCategory(bmi);

  const startEdit = (section: Section) => {
    setDraft(profile);
    setEditing(section);
  };

  const changed =
    editing === 'about'
      ? draft.age !== profile.age ||
        draft.gender !== profile.gender ||
        draft.weightKg !== profile.weightKg ||
        draft.heightCm !== profile.heightCm ||
        draft.smokingStatus !== profile.smokingStatus
      : JSON.stringify(draft.facts) !== JSON.stringify(profile.facts);
  const valid =
    emptyOrValid(draft.age, RANGES.age) &&
    emptyOrValid(draft.weightKg, RANGES.weightKg) &&
    emptyOrValid(draft.heightCm, RANGES.heightCm);

  const save = () => {
    if (editing === 'about') {
      const { age, gender, weightKg, heightCm, smokingStatus } = draft;
      replace({ ...profile, age, gender, weightKg, heightCm, smokingStatus });
    } else {
      replace({ ...profile, facts: draft.facts });
      // A cleared lasting answer is also cleared in the checks that ask it, so it isn't copied back
      for (const config of ASSESSMENTS) {
        for (const q of config.questions) {
          if (q.fact && profile.facts[q.fact] && !draft.facts[q.fact] && answers[config.key]?.answers[q.field]) {
            updateAnswers(config.key, (prev) => ({
              answers: { ...config.defaultForm, ...prev?.answers, [q.field]: '' },
              calculated: prev?.calculated ?? false,
            }));
          }
        }
      }
    }
    setEditing(null);
  };

  const editButton = (section: Section) =>
    editing === null && (
      <button type="button" className="btn btn--small" onClick={() => startEdit(section)}>
        {t('profile.edit')}
      </button>
    );

  const actions = (
    <div className={styles.actions}>
      <button type="button" className="btn" onClick={() => setEditing(null)}>
        {t('common.cancel')}
      </button>
      <button type="button" className="btn btn--primary" disabled={!changed || !valid} onClick={save}>
        <Icon name="save" size={16} /> {t('common.save')}
      </button>
    </div>
  );

  const factEdit = ({ check, question }: FactQuestion) => {
    const config = ASSESSMENTS_BY_KEY[check];
    const value = factValue(question, draft);
    const clear = () =>
      setDraft((p) => {
        const { [question.fact!]: _, ...facts } = p.facts;
        return { ...p, facts };
      });
    return (
      <div key={question.fact} className={styles.fact}>
        <div className={styles.factHead}>
          <p className={styles.factPrompt}>{questionPrompt(t, check, question, config.defaultForm, profile)}</p>
          {value && (
            <button type="button" className="link-button" onClick={clear}>
              {t('profile.clearAnswer')}
            </button>
          )}
        </div>
        <div className={styles.options}>
          {question.options.map((opt) => (
            <OptionTile
              key={opt.value}
              label={optionLabel(t, check, question.field, opt.value)}
              selected={value === opt.value}
              onSelect={() => setDraft((p) => ({ ...p, facts: { ...p.facts, [question.fact!]: opt.value } }))}
            />
          ))}
        </div>
      </div>
    );
  };

  const factRead = ({ check, question }: FactQuestion) => {
    const config = ASSESSMENTS_BY_KEY[check];
    const value = factValue(question, profile);
    return (
      <div key={question.fact} className={styles.fact}>
        <p className={styles.factQuestion}>{questionPrompt(t, check, question, config.defaultForm, profile)}</p>
        <p className={value ? styles.value : `${styles.value} ${styles.missing}`}>
          {value ? optionLabel(t, check, question.field, value) : t('profile.notAnswered')}
        </p>
      </div>
    );
  };

  return (
    <>
      <PageHeader icon="user" title={t('profile.title')} intro={t('profile.intro')} />

      <div className={styles.layout}>
        <section className={styles.card} aria-labelledby="about-you">
          <div className={styles.cardHead}>
            <h2 id="about-you" className={styles.heading}>
              {t('profile.aboutYou')}
            </h2>
            {editButton('about')}
          </div>

          <SmoothHeight>
            {editing === 'about' ? (
              <DraftProfileProvider draft={draft} onChange={setDraft}>
                {ALL_PROFILE_FIELDS.map((field) => (
                  <div key={field} className={styles.row}>
                    <h3 className={styles.rowLabel}>{t(`profile.short.${field}`)}</h3>
                    <div className={styles.options}>
                      <ProfileFieldInput field={field} />
                    </div>
                  </div>
                ))}
                {actions}
              </DraftProfileProvider>
            ) : (
              <dl className={styles.list}>
                {ALL_PROFILE_FIELDS.map((field) => {
                  const value = profileValue(t, field, profile, units);
                  return (
                    <div key={field} className={styles.item}>
                      <dt>{t(`profile.short.${field}`)}</dt>
                      <dd className={value ? undefined : styles.missing}>{value ?? t('profile.notAnswered')}</dd>
                    </div>
                  );
                })}
                <div className={styles.item}>
                  <dt>{t('bmi.label')}</dt>
                  <dd className={bmi ? undefined : styles.missing}>
                    {bmi || t('profile.notAnswered')}
                    {bmiCat && <span className={`chip ${styles[bmiCat.tone]}`}>{t(`bmi.${bmiCat.key}`)}</span>}
                  </dd>
                </div>
              </dl>
            )}
          </SmoothHeight>
        </section>

        <details
          className={`${styles.card} ${styles.background}`}
          open={backgroundOpen || editing === 'background'}
          onToggle={(e) => setBackgroundOpen(e.currentTarget.open)}
        >
          <summary>
            <span className={styles.heading}>{t('profile.background')}</span>
            <span className={styles.count}>{t('profile.answered', { done: answeredFacts, total: FACTS.length })}</span>
            <Icon name="chevron-down" size={18} />
          </summary>
          <div className={styles.cardHead}>
            <p className={styles.sub}>{t('profile.backgroundIntro')}</p>
            {editButton('background')}
          </div>
          <SmoothHeight>
            <div className={styles.groups}>
              {FACT_GROUPS.map((group) => (
                <div key={group.check} className={styles.group}>
                  <h3 className={styles.groupTitle}>
                    <Icon name={ASSESSMENTS_BY_KEY[group.check].icon} size={16} />
                    {t(`assess.${group.check}.name`)}
                  </h3>
                  {group.items.map(editing === 'background' ? factEdit : factRead)}
                </div>
              ))}
            </div>
            {editing === 'background' && actions}
          </SmoothHeight>
        </details>
      </div>
    </>
  );
}
