import { MOTION_EASE, MOTION_MS, prefersReducedMotion } from './motion';

// Makes every <details> fold in the app slide open and closed instead of jumping.
// The browser opens a <details> at once; here a click on its <summary> is caught and the height is animated.

// The running slide of each fold, so a second click mid-way can turn it around
const running = new WeakMap<HTMLDetailsElement, Animation>();

// Listens for clicks on any fold's title, once for the whole app; returns a function that stops it
export function enableSmoothDetails(): () => void {
  document.addEventListener('click', onSummaryClick);
  return () => document.removeEventListener('click', onSummaryClick);
}

// Turns a click on a <summary> into a smooth open or close of its <details>
function onSummaryClick(e: MouseEvent) {
  const summary = (e.target as Element | null)?.closest?.('summary');
  const details = summary?.parentElement;
  // Only the fold's own title counts (not a link or button inside it)
  if (!summary || !(details instanceof HTMLDetailsElement) || details.querySelector('summary') !== summary) return;
  if (e.defaultPrevented || (e.target as Element).closest('a, button, input, select, textarea')) return;
  if (prefersReducedMotion() || typeof details.animate !== 'function') return;
  e.preventDefault();
  slide(details);
}

// Animates the fold's height from where it is now to open or closed
function slide(details: HTMLDetailsElement) {
  const from = details.getBoundingClientRect().height;
  // Mid-way through a close, a click opens it again (and the other way round)
  const closing = details.hasAttribute('data-closing');
  const opening = running.has(details) ? closing : !details.open;
  running.get(details)?.cancel();

  details.removeAttribute('data-closing');
  details.open = true;
  const openHeight = details.getBoundingClientRect().height;
  const to = opening ? openHeight : closedHeight(details);
  // While closing, the title's arrow and other "open" styles turn back right away
  if (!opening) details.setAttribute('data-closing', '');

  details.style.overflow = 'hidden';
  const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: MOTION_MS,
    easing: MOTION_EASE,
  });
  running.set(details, animation);

  // When the slide ends, a closing fold really closes and the temporary styles go
  animation.onfinish = () => {
    running.delete(details);
    details.style.overflow = '';
    if (!opening) {
      details.removeAttribute('data-closing');
      details.open = false;
    }
  };
}

// The height of the fold with only its title showing, measured by closing it for a moment (nothing is drawn in between)
function closedHeight(details: HTMLDetailsElement): number {
  details.open = false;
  const height = details.getBoundingClientRect().height;
  details.open = true;
  return height;
}
