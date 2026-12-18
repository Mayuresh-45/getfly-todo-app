import { Plus } from 'lucide-react';
import Button from './ui/Button.jsx';
import { useTasks } from '../context/TasksContext.jsx';

// Page masthead: an editorial serif title over a quiet hairline, with an
// optional right-aligned action slot that stays put as the title wraps. The
// optional `eyebrow` sits above the title (used for the dashboard date).
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-line pb-4">
      <div className="min-w-0">
        {eyebrow ? <p className="text-eyebrow text-muted">{eyebrow}</p> : null}
        <h1
          className={`font-display text-[24px] font-medium leading-tight tracking-[-0.01em] text-ink ${
            eyebrow ? 'mt-1.5' : ''
          }`}
        >
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-[13px] leading-5 text-muted">{description}</p>
        ) : null}
      </div>
      {children ? (
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      ) : null}
    </header>
  );
}

// Shared primary action so every page opens the same modal.
export function NewTaskButton({ compact = false }) {
  const { openNewTask } = useTasks();
  return (
    <Button variant="primary" size={compact ? 'sm' : 'md'} onClick={openNewTask}>
      <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
      New Task
    </Button>
  );
}
