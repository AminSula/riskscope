import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useUserProfile } from '../../context/UserProfileContext';
import { usePreferences } from '../../context/PreferencesContext';
import { ALL_PROFILE_FIELDS } from '../../models/profile-field';
import { bmiCategory } from '../../utils/bmi';
import { profileValue } from '../../i18n/texts';
import { Mascot } from '../../components/Mascot';
import styles from './HomePage.module.scss';

// The profile at a glance (shared by every check), with a link to edit it
export function ProfileCard() {
  const { t } = useTranslation();
  const { profile, bmi } = useUserProfile();
  const { units } = usePreferences();
  const bmiCat = bmiCategory(bmi);
  const rows = ALL_PROFILE_FIELDS.map((f) => ({
    key: f,
    label: t(`profile.short.${f}`),
    value: profileValue(t, f, profile, units),
  }));
  const missing = rows.filter((r) => r.value === null).length;

  return (
    <aside className={styles.card} aria-labelledby="profile-card-title">
      <div className={styles.profileHead}>
        <Mascot mood={missing ? 'thinking' : 'happy'} size={48} />
        <div>
          <h2 id="profile-card-title">{t('profile.title')}</h2>
          <p>{missing ? t('home.profileMissing', { count: missing }) : t('home.profileDone')}</p>
        </div>
      </div>
      <dl className={styles.profileList}>
        {rows.map((row) => (
          <div key={row.key}>
            <dt>{row.label}</dt>
            <dd className={row.value ? undefined : styles.missing}>{row.value ?? t('home.notSet')}</dd>
          </div>
        ))}
        <div>
          <dt>{t('bmi.label')}</dt>
          <dd className={bmi ? undefined : styles.missing}>
            {bmi ? `${bmi}${bmiCat ? ` · ${t(`bmi.${bmiCat.key}`)}` : ''}` : t('home.notSet')}
          </dd>
        </div>
      </dl>
      <Link to="/profile" className="btn btn--block">
        {t('home.editProfile')}
      </Link>
    </aside>
  );
}
