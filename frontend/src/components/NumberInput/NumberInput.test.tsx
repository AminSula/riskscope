import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PreferencesProvider } from '../../context/PreferencesContext';
import { RANGES } from '../../models/user-profile';
import { NumberInput } from './NumberInput';

// Renders the input with the given units saved as the device setting
function renderInput(units: 'metric' | 'imperial', props: Partial<Parameters<typeof NumberInput>[0]> = {}) {
  localStorage.setItem('units', JSON.stringify(units));
  const onChange = vi.fn();
  render(
    <PreferencesProvider>
      <NumberInput
        value={null}
        onChange={onChange}
        range={RANGES.weightKg}
        measure="weight"
        label="Weight"
        {...props}
      />
    </PreferencesProvider>,
  );
  return onChange;
}

describe('NumberInput', () => {
  it('passes metric values straight through', async () => {
    const onChange = renderInput('metric');
    await userEvent.type(screen.getByLabelText('Weight'), '72,5');
    expect(onChange).toHaveBeenLastCalledWith(72.5);
    expect(screen.getByText('kg')).toBeInTheDocument();
  });

  it('shows pounds and saves kilograms', async () => {
    const onChange = renderInput('imperial', { value: 70 });
    expect(screen.getByLabelText('Weight')).toHaveValue('154.3');
    await userEvent.clear(screen.getByLabelText('Weight'));
    await userEvent.type(screen.getByLabelText('Weight'), '220');
    expect(onChange).toHaveBeenLastCalledWith(99.8);
  });

  it('shows a hint for an impossible value after leaving the field', async () => {
    renderInput('metric', { value: 900 });
    await userEvent.click(screen.getByLabelText('Weight'));
    await userEvent.tab();
    expect(screen.getByRole('status')).toHaveTextContent('Enter a value between 20 and 350 kg.');
  });

  it('asks for feet and inches for a height in imperial', () => {
    renderInput('imperial', {
      value: 175,
      range: RANGES.heightCm,
      measure: 'length',
      feetInches: true,
      label: 'Height',
    });
    expect(screen.getByLabelText('Feet')).toHaveValue('5');
    expect(screen.getByLabelText('Inches')).toHaveValue('9');
  });
});
