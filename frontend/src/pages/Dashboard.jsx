import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';
import PageHeader, { NewTaskButton } from '../components/PageHeader.jsx';
import SummaryStrip from '../components/SummaryStrip.jsx';
import TaskList from '../components/TaskList.jsx';
import UpcomingDeadlines from '../components/UpcomingDeadlines.jsx';
import ProductivitySummary from '../components/ProductivitySummary.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  formatFullDate,
  greeting,
  isCompleted,
  isOverdue,
  isToday,
  sortByDue,
  sortTasks,
  summarize,
} from '../services/taskUtils.js';

// Caps keep the overview calm; the full list lives on the My Tasks page.
const TODAY_LIMIT = 6;
const UPCOMING_LIMIT = 4;

// One restrained line of context, built only from real counters.
function buildSubtitle(summary) {
  if (summary.total === 0) return 'Create your first task to start planning your day.';
  if (summary.active === 0) return 'Every task is complete — nothing left on the board.';

  const parts = [`${summary.active} open task${summary.active === 1 ? '' : 's'}`];
  if (summary.dueToday > 0) parts.push(`${summary.dueToday} due today`);
  if (summary.overdue > 0) parts.push(`${summary.overdue} overdue`);
  return `You have ${parts.join(', ')}.`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, error, reload, toggleComplete } = useTasks();

  const summary = useMemo(() => summarize(tasks), [tasks]);

  // Today's priorities: open work due today, most urgent first.
  const today = useMemo(
    () =>
      sortTasks(
        tasks.filter((task) => !isCompleted(task) && isToday(task.dueDate)),
        'priority'
      ).slice(0, TODAY_LIMIT),
    [tasks]
  );

  // Upcoming: open tasks whose due date is still ahead, soonest first.
  const upcoming = useMemo(
    () =>
      sortByDue(
        tasks.filter(
          (task) =>
            !isCompleted(task) &&
            task.dueDate &&
            !isToday(task.dueDate) &&
            !isOverdue(task)
        )
      ).slice(0, UPCOMING_LIMIT),
    [tasks]
  );

  const showLoading = loading && tasks.length === 0;
  const showError = !loading && Boolean(error);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={formatFullDate(new Date())}
        title={`${greeting()}, ${user?.name?.trim() || 'there'}.`}
        description={buildSubtitle(summary)}
      >
        <NewTaskButton />
      </PageHeader>

      {showLoading ? (
        <LoadingState label="Loading your overview…" />
      ) : showError ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <SummaryStrip summary={summary} />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[13px] font-semibold text-ink">Today&rsquo;s priorities</h2>
                <Link
                  to="/tasks"
                  className="text-[12px] text-muted transition-colors hover:text-accent-strong"
                >
                  All tasks
                </Link>
              </div>

              {today.length ? (
                <TaskList tasks={today} onToggle={toggleComplete} />
              ) : (
                <div className="rounded-lg border border-line bg-surface">
                  <EmptyState
                    icon={CalendarCheck2}
                    title="Nothing due today"
                    hint={
                      summary.active
                        ? 'Your open work is scheduled for later in the week.'
                        : 'There are no open tasks right now.'
                    }
                  />
                </div>
              )}
            </section>

            <aside className="min-w-0 space-y-4">
              <UpcomingDeadlines tasks={upcoming} />
              <ProductivitySummary summary={summary} />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
