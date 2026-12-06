import type { ReactNode } from 'react';
import styles from './Collapse.module.scss';

interface CollapseProps {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

// Stays mounted so it slides both ways; inert while closed
export function Collapse({ open, id, className, children }: CollapseProps) {
  return (
    <div className={open ? `${styles.collapse} ${styles.open}` : styles.collapse} id={id} inert={!open}>
      <div className={styles.inner}>
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}
