import { useTranslation } from 'react-i18next';
import { GENDER_OPTIONS, SMOKING_OPTIONS, type ProfileFieldKey } from '../../models/profile-field';
import { RANGES } from '../../models/user-profile';
import { useUserProfile } from '../../context/UserProfileContext';
import { bmiCategory } from '../../utils/bmi';
import { OptionTile } from '../OptionTile';
import { NumberInput } from '../NumberInput';
import styles from './ProfileFieldInput.module.scss';

interface ProfileFieldInputProps {
  field: ProfileFieldKey;
  /** Inside a question page: number-key hints on the tiles and focus on the first box. */
  shortcuts?: boolean;
}

// The input(s) for one shared profile question, saved straight to the profile
export function ProfileFieldInput({ field, shortcuts = false }: ProfileFieldInputProps) {
  const { t } = useTranslation();
  const { profile, bmi, update } = useUserProfile();

  switch (field) {
    case 'age':
      return (
        <div className="measure">
          <NumberInput
            autoFocus={shortcuts}
            value={profile.age}
            onChange={(v) => update('age', v)}
            range={RANGES.age}
            example={42}
            ariaLabel={t('profile.fields.age.prompt')}
          />
        </div>
      );
    case 'weight-height': {
      const category = bmiCategory(bmi);
      return (
        <div className="measure">
          <NumberInput
            label={t('profile.weight')}
            value={profile.weightKg}
            onChange={(v) => update('weightKg', v)}
            range={RANGES.weightKg}
            measure="weight"
            example={70}
          />
          <NumberInput
            label={t('profile.height')}
            value={profile.heightCm}
            onChange={(v) => update('heightCm', v)}
            range={RANGES.heightCm}
            measure="length"
            example={175}
            feetInches
          />
          <div className={styles.bmi} aria-live="polite">
            <span className={styles.bmiLabel}>{t('bmi.label')}</span>
            <strong className={styles.bmiValue}>{bmi > 0 ? bmi : '–'}</strong>
            {category && <span className={`chip ${styles[category.tone]}`}>{t(`bmi.${category.key}`)}</span>}
          </div>
        </div>
      );
    }
    case 'gender':
      return GENDER_OPTIONS.map((value, i) => (
        <OptionTile
          key={value}
          label={t(`profile.gender.${value}`)}
          shortcut={shortcuts ? i + 1 : undefined}
          selected={profile.gender === value}
          onSelect={() => {
            update('gender', value);
          }}
        />
      ));
    case 'smoking':
      return SMOKING_OPTIONS.map((value, i) => (
        <OptionTile
          key={value}
          label={t(`profile.smoking.${value}`)}
          shortcut={shortcuts ? i + 1 : undefined}
          selected={profile.smokingStatus === value}
          onSelect={() => {
            update('smokingStatus', value);
          }}
        />
      ));
  }
}
