import type { Translations } from '../en';
import { ui } from './ui';
import { plan } from './plan';
import { diabetes } from './diabetes';
import { heart } from './heart';
import { hypertension } from './hypertension';
import { sleep } from './sleep';
import { migraine } from './migraine';
import { allergy } from './allergy';
import { cold } from './cold';

// All Albanian texts, in the same shape as English (TypeScript reports any missing key)
export const sq: Translations = {
  ...ui,
  plan,
  assess: { diabetes, heart, hypertension, sleep, migraine, allergy, cold },
};
