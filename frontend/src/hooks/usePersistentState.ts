import { useEffect, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';

export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => loadJSON<T>(key, initial));

  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
