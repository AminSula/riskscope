import { useEffect, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';

// useState that is loaded from and saved to localStorage
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => loadJSON<T>(key, initial));

  // Saves every change
  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
