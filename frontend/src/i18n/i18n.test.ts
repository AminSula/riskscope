import { describe, expect, it } from 'vitest';
import { en } from './en';
import { sq } from './sq';
import { ASSESSMENTS } from '../assessments';

// Every key path in a nested object, e.g. "home.start"
function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

// Reads a value by its key path
function get(obj: object, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
}

describe('translations', () => {
  it('English and Albanian have exactly the same keys', () => {
    expect(keys(sq).sort()).toEqual(keys(en).sort());
  });

  it('have no empty texts', () => {
    for (const lang of [en, sq]) for (const k of keys(lang)) expect(get(lang, k), k).not.toBe('');
  });

  it.each([
    ['en', en],
    ['sq', sq],
  ])('%s has a text for every question, answer and band of every check', (_lang, texts) => {
    for (const a of ASSESSMENTS) {
      const base = `assess.${a.key}`;
      for (const k of ['name', 'description', 'heading', 'intro', 'resultTitle'])
        expect(get(texts, `${base}.${k}`)).toBeTruthy();
      for (const q of a.questions) {
        expect(get(texts, `${base}.questions.${q.field}.prompt`), q.field).toBeTruthy();
        for (const o of q.options)
          expect(get(texts, `${base}.questions.${q.field}.options.${o.value}`), `${q.field}.${o.value}`).toBeTruthy();
      }
      for (const nf of a.numberFields ?? []) expect(get(texts, `${base}.numbers.${nf.field}.prompt`)).toBeTruthy();
      for (const t of a.tiers) expect(get(texts, `${base}.tiers.${t.key}`), t.key).toBeTruthy();
    }
  });
});
