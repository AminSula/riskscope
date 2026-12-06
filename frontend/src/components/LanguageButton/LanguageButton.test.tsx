import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../../i18n';
import { PreferencesProvider } from '../../context/PreferencesContext';
import { LanguageButton } from './LanguageButton';

describe('LanguageButton', () => {
  it('switches to the other language on each click', async () => {
    render(
      <PreferencesProvider>
        <LanguageButton />
      </PreferencesProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Change language to Shqip' }));
    expect(i18n.language).toBe('sq');
    await userEvent.click(screen.getByRole('button', { name: 'Ndrysho gjuhën në English' }));
    expect(i18n.language).toBe('en');
  });
});
