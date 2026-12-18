import { ArrowRight, CalendarCheck2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import DueDate from './DueDate.jsx';
import PriorityBadge from './PriorityBadge.jsx';
import EmptyState from './EmptyState.jsx';

// Secondary panel: the next few deadlines, kept deliberately quiet. The caller
// supplies open tasks with a future due date, already in chronological order.
export default function UpcomingDeadlines({ tasks }) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <h2 className="text-[13px] font-semibold text-ink">Upcoming deadlines</h2>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-[12px] text-muted transition-colors hover:text-accent-strong"
        >
          View all
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="Nothing scheduled"
          hint="Tasks with a due date after today will appear here."
        />
      ) : (
        <ul className="divide-y divide-line">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-muted/60"
            >
              <div className="min-w-0">
                <p className="truncate text-[13.5px] leading-5 text-ink">{task.title}</p>
                <span className="mt-1 inline-flex">
                  <PriorityBadge priority={task.priority} />
                </span>
              </div>
              <span className="shrink-0">
                <DueDate dueDate={task.dueDate} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
