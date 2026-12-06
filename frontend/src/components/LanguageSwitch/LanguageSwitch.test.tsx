import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../../i18n';
import { PreferencesProvider } from '../../context/PreferencesContext';
import { LanguageSwitch } from './LanguageSwitch';

describe('LanguageSwitch', () => {
  it('switches between EN and SHQ', async () => {
    render(
      <PreferencesProvider>
        <LanguageSwitch />
      </PreferencesProvider>,
    );
    const shq = screen.getByRole('button', { name: 'SHQ, Shqip' });
    await userEvent.click(shq);
    expect(i18n.language).toBe('sq');
    expect(shq).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'EN, English' }));
    expect(i18n.language).toBe('en');
  });
});
