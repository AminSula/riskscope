interface OptionTileProps {
  label: string;
  points?: number | null;
  selected: boolean;
  // Angular: @Output() select = new EventEmitter<void>() and (select)="..." in the parent.
  // In React the parent simply passes a function as a prop, and we call it.
  onSelect: () => void;
}

export function OptionTile({ label, points = null, selected, onSelect }: OptionTileProps) {
  return (
    // Angular: [class.selected]="selected" → build the className string yourself.
    // FIX vs Angular: aria-pressed so screen readers announce the selected tile.
    <button type="button" className={`option-tile${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={onSelect}>
      <span className="option-tile__indicator" aria-hidden="true" />
      <span className="option-tile__label">{label}</span>
      {/* Angular: *ngIf="points !== null" → `condition && <jsx>` */}
      {points !== null && (
        <span className="option-tile__points">
          {points} pt{points === 1 ? '' : 's'}
        </span>
      )}
    </button>
  );
}
