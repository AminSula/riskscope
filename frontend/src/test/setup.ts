// Runs before every test file: adds matchers like toBeInTheDocument() and loads the translations
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import i18n from '../i18n';

// Tests read English texts
i18n.changeLanguage('en');

// Removes what each test rendered and the settings it saved
afterEach(() => {
  cleanup();
  localStorage.clear();
});
