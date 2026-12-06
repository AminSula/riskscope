import type { ProfileFieldKey } from '../models/profile-field';
import { GENDER_OPTIONS, SMOKING_OPTIONS } from '../models/profile-field';
import { RANGES } from '../models/user-profile';
import { useUserProfile } from '../context/UserProfileContext';
import { OptionTile } from './OptionTile';
import { NumberInput } from './NumberInput';

/**
 * The input(s) for one shared profile field, reading from and writing to the profile context.
 *
 * Angular: these inputs were written out twice — once in wizard-step.component.html and once in
 * profile-questions.component.html. Here both places render this one component.
 */
export function ProfileFieldInput({ field, centered = false }: { field: ProfileFieldKey; centered?: boolean }) {
  const { profile, bmi, update } = useUserProfile();
  const inputClass = centered ? 'wizard-step__input' : undefined;

  switch (field) {
    case 'age':
      return (
        <div className={centered ? undefined : 'measurement-row'}>
          <NumberInput className={inputClass} value={profile.age} onChange={(v) => update('age', v)} placeholder="Age (years)" range={RANGES.age} />
        </div>
      );
    case 'weight-height':
      return (
        <div className="measurement-row">
          <NumberInput value={profile.weightKg} onChange={(v) => update('weightKg', v)} placeholder="Weight (kg)" range={RANGES.weightKg} />
          <NumberInput value={profile.heightCm} onChange={(v) => update('heightCm', v)} placeholder="Height (cm)" range={RANGES.heightCm} />
          <span className="measurement-readout">
            BMI: <strong>{bmi > 0 ? bmi : '--'}</strong>
          </span>
        </div>
      );
    case 'gender':
      // Angular: *ngFor="let opt of options" → options.map(...). Each item needs a unique `key`
      // so React can tell which element is which when the list changes.
      return GENDER_OPTIONS.map((opt) => (
        <OptionTile key={opt.value} label={opt.label} selected={profile.gender === opt.value} onSelect={() => update('gender', opt.value)} />
      ));
    case 'smoking':
      return SMOKING_OPTIONS.map((opt) => (
        <OptionTile
          key={opt.value}
          label={opt.label}
          selected={profile.smokingStatus === opt.value}
          onSelect={() => update('smokingStatus', opt.value)}
        />
      ));
  }
}
