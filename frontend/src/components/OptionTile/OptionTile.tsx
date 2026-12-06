import { Icon } from '../Icon';
import styles from './OptionTile.module.scss';

interface OptionTileProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
  /** Number key shown on the tile (the wizard listens for number keys). */
  shortcut?: number;
}

// One answer you can pick
export function OptionTile({ label, selected, onSelect, shortcut }: OptionTileProps) {
  return (
    <button
      type="button"
      data-option
      className={selected ? `${styles.option} ${styles.selected}` : styles.option}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className={styles.check} aria-hidden="true">
        <Icon name="check" size={14} />
      </span>
      <span className={styles.label}>{label}</span>
      {shortcut !== undefined && (
        <kbd className={styles.key} aria-hidden="true">
          {shortcut}
        </kbd>
      )}
    </button>
  );
}
