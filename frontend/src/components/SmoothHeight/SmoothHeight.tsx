import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { MOTION_EASE, MOTION_MS, prefersReducedMotion } from '../../utils/motion';

interface SmoothHeightProps {
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

// Animates its height when the content changes (width changes don't animate)
export function SmoothHeight({ className, innerClassName, children }: SmoothHeightProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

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
      animation.onfinish = () => {
        running = null;
        box.style.overflow = '';
      };
    });
    observer.observe(inner);
    return () => {
      observer.disconnect();
      running?.cancel();
      box.style.overflow = '';
    };
  }, []);

  return (
    <div ref={boxRef} className={className}>
      <div ref={innerRef} className={innerClassName} style={innerClassName ? undefined : { display: 'flow-root' }}>
        {children}
      </div>
    </div>
  );
}
