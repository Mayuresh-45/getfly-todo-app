import { PRIORITY_LABELS } from '../services/constants.js';

const DOT = {
  HIGH: 'bg-priority-high',
  MEDIUM: 'bg-priority-medium',
  LOW: 'bg-priority-low',
};

// Priority shown as a small dot + label rather than a heavy badge.
export default function PriorityBadge({ priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft">
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[priority] ?? 'bg-muted'}`} />
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
