// Shared timing for every open and close in the app, so all of them feel the same

/** How long an open or close takes, in milliseconds. */
export const MOTION_MS = 220;

/** Starts quickly and settles softly at the end. */
export const MOTION_EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

// True when the user asked their system for less motion; then things open and close at once
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
