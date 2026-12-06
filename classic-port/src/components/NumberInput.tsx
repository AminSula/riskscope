import { useState } from 'react';
import { isInRange, type NumberRange } from '../models/user-profile';

interface NumberInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder: string;
  range: NumberRange;
  className?: string;
}

/**
 * A controlled number input.
 *
 * Angular: [ngModel]="value" (ngModelChange)="update($event)" — and with type="number" Angular
 * hands you a number. React's onChange always gives a *string* (e.target.value), so we convert:
 * '' → null, anything else → Number.
 *
 * "Controlled" means React owns the value: the input shows exactly what `value` says, and every
 * keystroke goes through onChange → parent state → back in as `value`.
 */
export function NumberInput({ value, onChange, placeholder, range, className }: NumberInputProps) {
  // Only show the range hint after the user has left the field once, so it doesn't nag mid-typing.
  const [touched, setTouched] = useState(false);
  const showHint = touched && value !== null && !isInRange(value, range);

  return (
    <>
      <input
        type="number"
        inputMode="decimal"
        className={className}
        min={range.min}
        max={range.max}
        value={value ?? ''}
        placeholder={placeholder}
        aria-invalid={showHint}
        onChange={(e) => {
          const raw = e.target.value;
          onChange(raw === '' ? null : Number(raw));
        }}
        onBlur={() => setTouched(true)}
      />
      {showHint && (
        <span className="field-hint">
          Enter a value between {range.min} and {range.max} {range.unit}.
        </span>
      )}
    </>
  );
}
