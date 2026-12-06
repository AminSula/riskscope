import { useEffect, useState } from 'react';
import { MOTION_MS, prefersReducedMotion } from '../utils/motion';

// Keeps something mounted a little after hiding, so it can fade out
export function usePresence(show: boolean, ms = MOTION_MS) {
  const [mounted, setMounted] = useState(show);

  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    const id = window.setTimeout(() => setMounted(false), prefersReducedMotion() ? 0 : ms);
    return () => window.clearTimeout(id);
  }, [show, ms]);

  return { mounted: show || mounted, closing: !show && mounted };
}
