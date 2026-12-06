import { MOTION_EASE, MOTION_MS, prefersReducedMotion } from './motion';

// Makes every <details> slide open and closed by catching <summary> clicks and animating the height

const running = new WeakMap<HTMLDetailsElement, Animation>();

export function enableSmoothDetails(): () => void {
  document.addEventListener('click', onSummaryClick);
  return () => document.removeEventListener('click', onSummaryClick);
}

function onSummaryClick(e: MouseEvent) {
  const summary = (e.target as Element | null)?.closest?.('summary');
  const details = summary?.parentElement;
  if (!summary || !(details instanceof HTMLDetailsElement) || details.querySelector('summary') !== summary) return;
  if (e.defaultPrevented || (e.target as Element).closest('a, button, input, select, textarea')) return;
  if (prefersReducedMotion() || typeof details.animate !== 'function') return;
  e.preventDefault();
  slide(details);
}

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
  if (!opening) details.setAttribute('data-closing', '');

  details.style.overflow = 'hidden';
  const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: MOTION_MS,
    easing: MOTION_EASE,
  });
  running.set(details, animation);

  animation.onfinish = () => {
    running.delete(details);
    details.style.overflow = '';
    if (!opening) {
      details.removeAttribute('data-closing');
      details.open = false;
    }
  };
}

// Height with only the title showing, measured by closing it for a moment
function closedHeight(details: HTMLDetailsElement): number {
  details.open = false;
  const height = details.getBoundingClientRect().height;
  details.open = true;
  return height;
}
