import { ui } from './ui';
import { plan } from './plan';
import { diabetes } from './diabetes';
import { heart } from './heart';
import { hypertension } from './hypertension';
import { sleep } from './sleep';
import { migraine } from './migraine';
import { allergy } from './allergy';
import { cold } from './cold';

// All English texts: the UI plus one block per check under `assess`
export const en = {
  ...ui,
  plan,
  assess: { diabetes, heart, hypertension, sleep, migraine, allergy, cold },
};

/** The shape every language must have (Albanian is checked against it). */
export type Translations = typeof en;
