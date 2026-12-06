import { useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import type { WizardStep } from '../../models/wizard-step';
import type { UserProfile } from '../../models/user-profile';
import { isProfileFieldAnswered, type ProfileFieldKey } from '../../models/profile-field';
import { DraftProfileProvider, useUserProfile } from '../../context/UserProfileContext';
import { usePreferences } from '../../context/PreferencesContext';
import { numberPrompt, optionLabel, pointsLabel, stepAnswer, stepPrompt } from '../../i18n/texts';
import { isFieldAnswered, stepPoints } from '../../utils/assessment';
import { Collapse } from '../Collapse';
import { Icon } from '../Icon';
import { OptionTile } from '../OptionTile';
import { NumberInput } from '../NumberInput';
import { ProfileFieldInput } from '../ProfileFieldInput';
import styles from './Wizard.module.scss';

const PROFILE_KEYS: Record<ProfileFieldKey, (keyof UserProfile)[]> = {
  age: ['age'],
  gender: ['gender'],
  'weight-height': ['weightKg', 'heightCm'],
  smoking: ['smokingStatus'],
};

interface ReviewItemProps {
  step: WizardStep;
  engine: AssessmentEngine;
  answered: boolean;
  changed: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function ReviewItem({ step, engine, answered, changed, open, onOpen, onClose }: ReviewItemProps) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const { profile, update } = useUserProfile();
  const { config, form } = engine;
  const [draft, setDraft] = useState(form[step.id]);
  const [draftProfile, setDraftProfile] = useState(profile);
  const bodyId = `edit-${step.id}`;
  const points = stepPoints(step, form);
  const answer = stepAnswer(t, step, config, form, profile, units);

  const valid =
    step.kind === 'profile'
      ? isProfileFieldAnswered(draftProfile, step.profileField)
      : isFieldAnswered(config, { ...form, [step.id]: draft }, step.id);
  const dirty =
    step.kind === 'profile'
      ? PROFILE_KEYS[step.profileField].some((k) => draftProfile[k] !== profile[k])
      : draft !== form[step.id];

  const startEdit = () => {
    setDraft(form[step.id]);
    setDraftProfile(profile);
    onOpen();
    requestAnimationFrame(() =>
      document.getElementById(bodyId)?.querySelector<HTMLElement>('input, button[data-option]')?.focus(),
    );
  };

  const save = () => {
    if (!valid || !dirty) return;
    if (step.kind === 'profile') for (const k of PROFILE_KEYS[step.profileField]) update(k, draftProfile[k] as never);
    else engine.setField(step.id, draft);
    onClose();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
      e.preventDefault();
      save();
    }
  };

  const classes = [styles.item, !answered && styles.missing, open && styles.itemOpen].filter(Boolean).join(' ');
  return (
    <li className={classes}>
      <button
        type="button"
        className={styles.itemHead}
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={open ? onClose : startEdit}
      >
        <span className={styles.reviewNumber}>{answered ? <Icon name="check" size={14} /> : step.number}</span>
        <span className={styles.reviewText}>
          <span className={styles.reviewPrompt}>{stepPrompt(t, step, config, form, profile)}</span>
          <strong>
            {answer ?? t('wizard.notAnswered')}
            {points !== null && <small className={styles.reviewPoints}>{pointsLabel(t, points)}</small>}
            {changed && <span className={styles.changed}>{t('wizard.changed')}</span>}
          </strong>
        </span>
        <span className={styles.edit} aria-hidden="true">
          {open ? <Icon name="close" size={16} /> : t(answered ? 'wizard.edit' : 'wizard.answer')}
        </span>
      </button>

      <Collapse open={open} id={bodyId} className={styles.editor}>
        <div onKeyDown={onKey}>
          <div className={styles.editorInputs}>
            {step.kind === 'tile' &&
              step.question.options.map((opt) => (
                <OptionTile
                  key={opt.value}
                  label={optionLabel(t, config.key, step.id, opt.value)}
                  selected={draft === opt.value}
                  onSelect={() => setDraft(opt.value)}
                />
              ))}
            {step.kind === 'number' && (
              <div className="measure">
                <NumberInput
                  value={typeof draft === 'number' ? draft : null}
                  onChange={setDraft}
                  range={step.numberField.range}
                  measure={step.numberField.measure}
                  example={step.numberField.example}
                  ariaLabel={numberPrompt(t, config.key, step.numberField)}
                />
              </div>
            )}
            {step.kind === 'profile' && (
              <DraftProfileProvider draft={draftProfile} onChange={setDraftProfile}>
                <ProfileFieldInput field={step.profileField} />
              </DraftProfileProvider>
            )}
          </div>
          <div className={styles.editorActions}>
            <button type="button" className="btn btn--small" onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button type="button" className="btn btn--primary btn--small" onClick={save} disabled={!valid || !dirty}>
              {t('common.save')}
            </button>
          </div>
        </div>
      </Collapse>
    </li>
  );
}
