import { useEffect, useRef } from 'react';

/**
 * Saves `value` a moment after it stops changing (a "debounce"), so typing your weight sends one
 * request instead of one per keystroke.
 *
 *   - `value === null` means "not loaded from the server yet": nothing is saved.
 *   - The first loaded value is what the server already has, so it isn't sent back.
 *   - `save` gets the new value and the last saved one (handy to send only what changed).
 *   - If the component unmounts before the timer fires (e.g. on logout), it saves right away.
 */
export function useAutoSave<T>(value: T | null, save: (value: T, previous: T) => void, delay = 500) {
  const saved = useRef<T | null>(null);
  const pending = useRef<T | null>(null);
  const saveRef = useRef(save);
  // Always calls the newest `save` function
  useEffect(() => {
    saveRef.current = save;
  });

  // Sends the waiting value now
  const flush = () => {
    if (pending.current === null || saved.current === null) return;
    const next = pending.current;
    const previous = saved.current;
    pending.current = null;
    saved.current = next;
    saveRef.current(next, previous);
  };

  // Starts (or restarts) the half-second timer on every change
  useEffect(() => {
    if (value === null) return;
    if (saved.current === null) {
      saved.current = value; // just loaded
      return;
    }
    if (value === saved.current) return;
    pending.current = value;
    const timer = setTimeout(flush, delay);
    return () => clearTimeout(timer); // value changed again before the timer fired: start over
  }, [value, delay]);

  // Saves right away when the component goes away
  useEffect(() => flush, []);
}
