import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Measure } from '../../models/assessment';
import { isInRange, type NumberRange } from '../../models/user-profile';
import { usePreferences } from '../../context/PreferencesContext';
import { cmToFeetInches, feetInchesToCm, fromDisplay, toDisplay, unitFor } from '../../utils/units';
import styles from './NumberInput.module.scss';

interface NumberInputProps {
  /** The stored value, always metric. */
  value: number | null;
  onChange: (value: number | null) => void;
  /** Allowed values, metric. */
  range: NumberRange;
  /** Length or weight: shown in the user's units. Leave out for plain numbers (age). */
  measure?: Measure;
  /** A typical value (metric), shown as the placeholder. */
  example?: number;
  label?: string;
  /** Used for screen readers when there is no visible label. */
  ariaLabel?: string;
  autoFocus?: boolean;
  /** Show a height as feet + inches in imperial units. */
  feetInches?: boolean;
}

// Reads a typed number, accepting "72,5" as well as "72.5"
function parse(raw: string): number | null {
  if (raw.trim() === '') return null;
  const n = Number(raw.replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

// A number box with its unit; converts between metric (stored) and the units the user picked
export function NumberInput(props: NumberInputProps) {
  const { units } = usePreferences();
  if (props.feetInches && units === 'imperial') return <FeetInchesInput {...props} />;
  return <SingleInput {...props} />;
}

// One number box
function SingleInput({ value, onChange, range, measure, example, label, ariaLabel, autoFocus }: NumberInputProps) {
  const { t } = useTranslation();
  const { units } = usePreferences();
  const id = useId();

  // Stored value → what the user sees
  const show = (v: number | null) => (v === null ? '' : String(measure ? toDisplay(v, measure, units) : v));
  // What the user typed is kept as text, so "7" on the way to "72" isn't rounded or reformatted
  const [draft, setDraft] = useState(() => show(value));
  const [touched, setTouched] = useState(false);
  const emitted = useRef({ value, units });

  // Shows the new value when it changes from outside, or when the units change
  useEffect(() => {
    if (emitted.current.value === value && emitted.current.units === units) return;
    emitted.current = { value, units };
    setDraft(show(value));
  }, [value, units]);

  // Converts what was typed to metric and passes it up
  const change = (raw: string) => {
    setDraft(raw);
    const n = parse(raw);
    const metric = n === null || Number.isNaN(n) ? null : measure ? fromDisplay(n, measure, units) : n;
    emitted.current = { value: metric, units };
    onChange(metric);
  };

  const unit = measure ? unitFor(measure, units) : range.unit;
  const typed = parse(draft);
  const invalid = touched && typed !== null && (Number.isNaN(typed) || !isInRange(value, range));
  const min = measure ? Math.ceil(toDisplay(range.min, measure, units)) : range.min;
  const max = measure ? Math.floor(toDisplay(range.max, measure, units)) : range.max;

  return (
    <Field
      id={id}
      label={label}
      invalid={invalid}
      hint={t(range.whole ? 'number.wholeRange' : 'number.range', { min, max, unit: t(`units.${unit}`) })}
    >
      <div className={styles.box}>
        <input
          id={id}
          type="text"
          inputMode={range.whole ? 'numeric' : 'decimal'}
          autoComplete="off"
          autoFocus={autoFocus}
          value={draft}
          placeholder={
            example
              ? t('number.example', { value: measure ? Math.round(toDisplay(example, measure, units)) : example })
              : undefined
          }
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-hint` : undefined}
          onChange={(e) => change(e.target.value)}
          onBlur={() => setTouched(true)}
        />
        <span className={styles.unit} aria-hidden="true">
          {t(`units.${unit}`)}
        </span>
      </div>
    </Field>
  );
}

// Height as two boxes: feet and inches
function FeetInchesInput({ value, onChange, range, label, autoFocus }: NumberInputProps) {
  const { t } = useTranslation();
  const id = useId();
  // Stored cm → the feet and inches boxes
  const split = (v: number | null) => {
    if (v === null) return { ft: '', inch: '' };
    const { ft, inch } = cmToFeetInches(v);
    return { ft: String(ft), inch: String(inch) };
  };
  const [draft, setDraft] = useState(() => split(value));
  const [touched, setTouched] = useState(false);
  const emitted = useRef(value);

  // Shows the new value when it changes from outside
  useEffect(() => {
    if (emitted.current === value) return;
    emitted.current = value;
    setDraft(split(value));
  }, [value]);

  // Turns feet + inches into cm and passes it up
  const change = (next: { ft: string; inch: string }) => {
    setDraft(next);
    const ft = parse(next.ft);
    const inch = parse(next.inch);
    const cm =
      ft === null && inch === null
        ? null
        : feetInchesToCm(Number.isNaN(ft) ? 0 : (ft ?? 0), Number.isNaN(inch) ? 0 : (inch ?? 0));
    emitted.current = cm;
    onChange(cm);
  };

  const invalid = touched && value !== null && !isInRange(value, range);
  const min = cmToFeetInches(range.min);
  const max = cmToFeetInches(range.max);
  const hint = t('number.rangeFeet', { min: `${min.ft}′${min.inch}″`, max: `${max.ft}′${max.inch}″` });

  return (
    <Field id={id} label={label} invalid={invalid} hint={hint}>
      <div className={styles.pair} onBlur={() => setTouched(true)}>
        <div className={styles.box}>
          <input
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoFocus={autoFocus}
            value={draft.ft}
            placeholder="5"
            aria-label={t('units.ftLong')}
            aria-invalid={invalid}
            onChange={(e) => change({ ...draft, ft: e.target.value })}
          />
          <span className={styles.unit} aria-hidden="true">
            {t('units.ft')}
          </span>
        </div>
        <div className={styles.box}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={draft.inch}
            placeholder="9"
            aria-label={t('units.inLong')}
            aria-invalid={invalid}
            onChange={(e) => change({ ...draft, inch: e.target.value })}
          />
          <span className={styles.unit} aria-hidden="true">
            {t('units.in')}
          </span>
        </div>
      </div>
    </Field>
  );
}

interface FieldProps {
  id: string;
  label?: string;
  invalid: boolean;
  hint: string;
  children: ReactNode;
}

// Label, the input(s) and the "enter a value between…" hint
function Field({ id, label, invalid, hint, children }: FieldProps) {
  return (
    <div className={invalid ? `${styles.field} ${styles.invalid}` : styles.field}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {invalid && (
        <span className={styles.hint} id={`${id}-hint`} role="status">
          {hint}
        </span>
      )}
    </div>
  );
}
