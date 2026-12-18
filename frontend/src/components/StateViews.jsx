import { Loader2, TriangleAlert } from 'lucide-react';

// Shared loading placeholder for list areas.
export function LoadingState({ label = 'Loading tasks…' }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-6 py-12 text-[13px] text-muted">
      <Loader2 size={16} className="animate-spin" />
      {label}
    </div>
  );
}

// Shared error placeholder with an optional retry action.
export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-line bg-surface px-6 py-10 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface-muted text-priority-high">
        <TriangleAlert size={16} />
      </span>
      <p className="text-[13.5px] font-medium text-ink">Something went wrong</p>
      <p className="max-w-xs text-[12.5px] text-muted">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 h-8 rounded-md border border-line px-3 text-[12.5px] text-ink-soft transition-colors hover:bg-surface-muted"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
