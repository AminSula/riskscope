import { useEffect, useState } from 'react';
import { MOTION_MS, prefersReducedMotion } from '../utils/motion';

// Keeps something on screen a little after it is told to hide, so it can fade out instead of vanishing.
// `mounted`: render it. `closing`: it is on its way out (add the closing style).
export function usePresence(show: boolean, ms = MOTION_MS) {
  const [mounted, setMounted] = useState(show);

  // Shows at once; hides only after the closing animation had its time
  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    // Takes it off the screen once it has faded out
    const id = window.setTimeout(() => setMounted(false), prefersReducedMotion() ? 0 : ms);
    // Shown again before that: keep it
    return () => window.clearTimeout(id);
  }, [show, ms]);

  return { mounted: show || mounted, closing: !show && mounted };
}
