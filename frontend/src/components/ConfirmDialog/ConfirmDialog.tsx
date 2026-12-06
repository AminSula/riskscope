import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { MOTION_MS, prefersReducedMotion } from '../../utils/motion';
import styles from './ConfirmDialog.module.scss';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  /** Red confirm button, for things that can't be undone. */
  danger?: boolean;
  busy?: boolean;
  /** Disables the confirm button (e.g. until a password is typed). */
  canConfirm?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// A modal "Are you sure?" box, built on the browser's <dialog>
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { open, title, children, confirmLabel, danger, busy, canConfirm = true, onConfirm, onCancel } = props;
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  // Each dialog gets its own title id, so two dialogs on one page don't clash
  const titleId = useId();

  // Opens and closes the native dialog with the `open` prop; closing first plays a short fade-out
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal?.();
    if (open || !dialog.open) return;
    if (prefersReducedMotion()) {
      dialog.close();
      return;
    }
    dialog.setAttribute('data-closing', '');
    // Really closes once the fade-out is done
    const id = window.setTimeout(() => {
      dialog.removeAttribute('data-closing');
      dialog.close();
    }, MOTION_MS);
    // Opened again mid-way (or the page left): stop the close
    return () => {
      window.clearTimeout(id);
      dialog.removeAttribute('data-closing');
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault(); // Escape: let the parent decide
        onCancel();
      }}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (canConfirm && !busy) onConfirm();
        }}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children && <div className={styles.body}>{children}</div>}
        <div className={styles.actions}>
          <button type="button" className="btn" onClick={onCancel}>
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            className={danger ? 'btn btn--danger' : 'btn btn--primary'}
            disabled={busy || !canConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
