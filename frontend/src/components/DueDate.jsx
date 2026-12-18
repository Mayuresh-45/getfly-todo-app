import { CalendarDays } from 'lucide-react';
import { dueMeta } from '../services/taskUtils.js';

const TONE = {
  overdue: 'text-priority-high',
  today: 'text-accent-strong',
  soon: 'text-ink-soft',
  later: 'text-muted',
};

// Due date is text-first; colour carries the urgency, not decoration.
// Overdue entries get a touch more weight so they read at a glance. When a
// due time is present it is shown alongside the day label in the local zone.
export default function DueDate({ dueDate }) {
  const { label, tone, time } = dueMeta(dueDate);
  return (
    <span
      className={[
        'inline-flex min-w-0 items-center gap-1.5 text-[12.5px] tabular-nums',
        TONE[tone] ?? TONE.later,
        tone === 'overdue' ? 'font-medium' : '',
      ].join(' ')}
    >
      <CalendarDays size={13} className="shrink-0 opacity-70" aria-hidden="true" />
      <span className="truncate">{label}</span>
      {time ? (
        <span className="shrink-0 text-muted">
          <span aria-hidden="true">·</span> {time}
        </span>
      ) : null}
    </span>
  );
}
