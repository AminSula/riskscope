import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { MOTION_EASE, MOTION_MS, prefersReducedMotion } from '../../utils/motion';

interface SmoothHeightProps {
  className?: string;
  /** Class for the content box inside, e.g. a grid with gaps. */
  innerClassName?: string;
  children: ReactNode;
}

// A box that grows and shrinks smoothly when what is inside it changes (a list gets longer, read view turns into edit view).
// A change of width (window resized, phone turned) doesn't animate.
export function SmoothHeight({ className, innerClassName, children }: SmoothHeightProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Watches the content's size and slides the box from its old height to the new one
  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner || typeof ResizeObserver === 'undefined' || typeof box.animate !== 'function') return;

    let lastHeight = inner.offsetHeight;
    let lastWidth = inner.offsetWidth;
    let running: Animation | null = null;

    // Runs after the new layout and before it is drawn, so the old height can be put back first
    const observer = new ResizeObserver(() => {
      const height = inner.offsetHeight;
      const width = inner.offsetWidth;
      // Mid-slide, start from where the box is right now
      const from = running ? box.getBoundingClientRect().height : lastHeight;
      const sameWidth = width === lastWidth;
      lastHeight = height;
      lastWidth = width;
      if (!sameWidth || Math.abs(from - height) < 1 || prefersReducedMotion()) return;

      running?.cancel();
      box.style.overflow = 'hidden';
      const animation = box.animate([{ height: `${from}px` }, { height: `${height}px` }], {
        duration: MOTION_MS,
        easing: MOTION_EASE,
      });
      running = animation;
      // Once there, the box goes back to its natural height and shows anything that sticks out
      animation.onfinish = () => {
        running = null;
        box.style.overflow = '';
      };
    });
    observer.observe(inner);
    // Stops watching when the box leaves the page
    return () => {
      observer.disconnect();
      running?.cancel();
      box.style.overflow = '';
    };
  }, []);

  return (
    <div ref={boxRef} className={className}>
      {/* flow-root (or the given grid) keeps the children's margins inside, so the measured height is the real one */}
      <div ref={innerRef} className={innerClassName} style={innerClassName ? undefined : { display: 'flow-root' }}>
        {children}
      </div>
    </div>
  );
}
