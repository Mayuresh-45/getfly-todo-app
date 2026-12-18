import { Check, TriangleAlert, X } from 'lucide-react';
import IconButton from './ui/IconButton.jsx';

// Transient feedback for task actions (create/update/delete/errors).
// Auto-dismiss is handled by TasksContext; this only renders + allows closing.
export default function Toast({ notice, onClose }) {
  const isError = notice.type === 'error';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className={[
          'pointer-events-auto flex max-w-[calc(100vw-2rem)] animate-rise items-center gap-2.5 rounded-lg border bg-surface py-2 pl-3 pr-1.5 text-[13px] leading-5 text-ink shadow-md sm:max-w-md',
          isError ? 'border-priority-high/25' : 'border-line',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
            isError ? 'bg-priority-high/10 text-priority-high' : 'bg-success-soft text-success',
          ].join(' ')}
        >
          {isError ? <TriangleAlert size={13} /> : <Check size={13} strokeWidth={3} />}
        </span>
        <span className="min-w-0 break-words">{notice.message}</span>
        <IconButton label="Dismiss notification" size="sm" onClick={onClose}>
          <X size={14} />
        </IconButton>
      </div>
    </div>
  );
}
