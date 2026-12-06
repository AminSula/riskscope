import { useEffect, useRef } from 'react';

// Saves `value` a moment after it stops changing; null means not loaded yet, and unmounting saves at once
export function useAutoSave<T>(value: T | null, save: (value: T, previous: T) => void, delay = 500) {
  const saved = useRef<T | null>(null);
  const pending = useRef<T | null>(null);
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  const flush = () => {
    if (pending.current === null || saved.current === null) return;
    const next = pending.current;
    const previous = saved.current;
    pending.current = null;
    saved.current = next;
    saveRef.current(next, previous);
  };

  useEffect(() => {
    if (value === null) return;
    if (saved.current === null) {
      saved.current = value;
      return;
    }
    if (value === saved.current) return;
    pending.current = value;
    const timer = setTimeout(flush, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  useEffect(() => flush, []);
}
