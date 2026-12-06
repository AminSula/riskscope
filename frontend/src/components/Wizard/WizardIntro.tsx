import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { usePreferences } from '../../context/PreferencesContext';
import { isProfileFieldAnswered } from '../../models/profile-field';
import { optionLabel, profileValue } from '../../i18n/texts';
import { Icon } from '../Icon';
import { Mascot } from '../Mascot';
import styles from './Wizard.module.scss';

interface WizardIntroProps {
  engine: AssessmentEngine;
  stepCount: number;
  started: boolean;
  knownFields: string[];
  askAgain: boolean;
  onAskAgain: (value: boolean) => void;
  onStart: () => void;
}

function hasKeyboard() {
  return window.matchMedia?.('(hover: hover)').matches ?? false;
}

export function WizardIntro({
  engine,
  stepCount,
  started,
  knownFields,
  askAgain,
  onAskAgain,
  onStart,
}: WizardIntroProps) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const { config, form, profile } = engine;
  const minutes = Math.max(1, Math.ceil(stepCount / 4));
  const title = started ? 'wizard.continueTitle' : 'wizard.title';

  const known = [
    ...config.profileFields
      .filter((f) => isProfileFieldAnswered(profile, f))
      .map((f) => ({ id: f, label: t(`profile.short.${f}`), value: profileValue(t, f, profile, units) })),
    ...config.questions
      .filter((q) => knownFields.includes(q.field) && q.fact)
      .map((q) => ({
        id: q.field,
        label: t(`facts.${q.fact}`),
        value: optionLabel(t, config.key, q.field, String(form[q.field])),
      })),
  ];

  return (
    <div className={`${styles.wizard} ${styles.panel}`}>
      <div className={styles.introHead}>
        <Mascot mood="happy" size={56} />
        <div>
          <h2 className={styles.introTitle}>{t(title)}</h2>
          <p className={styles.introMeta}>{t('check.length', { count: stepCount, minutes })}</p>
        </div>
      </div>

      <ul className={styles.how}>
        <li>
          <Icon name="list" size={18} />
          {t('wizard.howOne')}
        </li>
        <li>
          <Icon name="check" size={18} />
          {t('wizard.howReview')}
        </li>
        <li>
          <Icon name="save" size={18} />
          {t('wizard.howSaved')}
        </li>
      </ul>

      {known.length > 0 && (
        <section className={styles.known}>
          <h3>{t('wizard.knownTitle')}</h3>
          <p>{t('wizard.knownBody')}</p>
          <dl>
            {known.map((k) => (
              <div key={k.id}>
                <dt>{k.label}</dt>
                <dd>{k.value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.knownFoot}>
            {knownFields.length > 0 && (
              <label className={styles.askAgain}>
                <input type="checkbox" checked={askAgain} onChange={(e) => onAskAgain(e.target.checked)} />
                {t('wizard.askAgain')}
              </label>
            )}
            <Link to="/profile" className="link-button">
              {t('wizard.editProfile')}
            </Link>
          </div>
        </section>
      )}

      <div className={styles.nav}>
        <span />
        <button type="button" className="btn btn--primary" onClick={onStart} autoFocus={hasKeyboard()}>
          {t(started ? 'wizard.continue' : 'wizard.start')}
          <Icon name="arrow-right" size={18} />
        </button>
      </div>
    </div>
  );
}
