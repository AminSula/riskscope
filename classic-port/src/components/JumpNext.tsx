export function JumpNext({ onJump }: { onJump: () => void }) {
  return (
    <button type="button" className="jump-next" onClick={onJump}>
      Next unanswered question
    </button>
  );
}
