import type { ReactNode } from 'react';
import styles from './Collapse.module.scss';

interface CollapseProps {
  open: boolean;
  id?: string;
  /** Class for the content box (spacing, gaps). */
  className?: string;
  children: ReactNode;
}

// A block that slides open and closed. It stays mounted, so the slide is smooth both ways;
// while closed it can't be reached with the keyboard or a screen reader (inert).
export function Collapse({ open, id, className, children }: CollapseProps) {
  return (
    <div className={open ? `${styles.collapse} ${styles.open}` : styles.collapse} id={id} inert={!open}>
      {/* The clipping box; the content box inside keeps its own padding, so nothing peeks out when closed */}
      <div className={styles.inner}>
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}
