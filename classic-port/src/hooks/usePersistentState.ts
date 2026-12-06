import { useEffect, useState } from 'react';
import { loadJSON, saveJSON } from '../lib/storage';

/**
 * useState that is loaded from and saved to localStorage.
 *
 * Angular: your services did this with `signal(this.load())` + an `effect()` that saved on
 * every change. React's version of that is exactly the same two pieces:
 *   - useState with a *lazy initializer* (the function only runs on the first render)
 *   - useEffect that re-runs whenever `value` changes.
 *
 * `merge` lets stored objects pick up fields added later (like `{ ...defaults, ...stored }`
 * in the Angular load() methods).
 */
export function usePersistentState<T>(key: string, initial: T, merge = false) {
  const [value, setValue] = useState<T>(() => {
    const stored = loadJSON<T | null>(key, null);
    if (stored === null) return initial;
    return merge ? ({ ...initial, ...stored } as T) : stored;
  });

  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
