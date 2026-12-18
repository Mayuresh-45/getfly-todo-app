import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import TaskList from '../components/TaskList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import { ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import { isCompleted, sortTasks, startOfDay } from '../services/taskUtils.js';

// Monday-first week, matching the grid columns.
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// How many tasks a single cell lists before the rest collapse into "+N more".
const CELL_LIMIT = 3;

const PRIORITY_DOT = {
  HIGH: 'bg-priority-high',
  MEDIUM: 'bg-priority-medium',
  LOW: 'bg-priority-low',
};

// Open tasks carry their priority colour; finished ones recede to a neutral dot.
const dotClass = (task) =>
  isCompleted(task) ? 'bg-line-strong' : PRIORITY_DOT[task.priority] ?? 'bg-muted';

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

// Whole Monday-first weeks covering the month, padded with the leading and
// trailing days of the adjacent months so the first and last rows line up.
function buildWeeks(cursor) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0 … Sunday = 6
  const total = Math.ceil((offset + daysInMonth(first)) / 7) * 7;

  const cells = Array.from({ length: total }, (_, i) => {
    const date = new Date(year, month, 1 - offset + i);
    return { date, key: dayKey(date), inMonth: date.getMonth() === month };
  });

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function describeDay(date, count, isToday) {
  const base = date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const tasks = count ? `, ${count} task${count === 1 ? '' : 's'}` : ', no tasks';
  return `${base}${tasks}${isToday ? ', today' : ''}`;
}

export default function Calendar() {
  const {
    tasks,
    loading,
    error,
    reload,
    toggleComplete,
    setTaskStatus,
    setTaskPriority,
    openEditTask,
    deleteTask,
  } = useTasks();

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const cellRefs = useRef(new Map());
  const restoreFocus = useRef(false);

  const selectedKey = dayKey(selected);
  const todayKey = dayKey(new Date());

  // Only tasks with a due date appear on the calendar.
  const byDay = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (!task.dueDate) return;
      const key = dayKey(new Date(task.dueDate));
      (map[key] ??= []).push(task);
    });
    return map;
  }, [tasks]);

  const weeks = useMemo(() => buildWeeks(cursor), [cursor]);
  const selectedTasks = useMemo(
    () => sortTasks(byDay[selectedKey] ?? [], 'priority'),
    [byDay, selectedKey]
  );

  const monthLabel = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const selectedLabel = selected.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Keep keyboard focus on the day the arrow keys just moved to.
  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    cellRefs.current.get(selectedKey)?.focus();
  }, [selectedKey]);

  // Selecting a day also brings its month into view, so the grid and the
  // details panel can never disagree about the active date.
  const selectDate = (date) => {
    setSelected(date);
    setCursor(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  // Step to another month, keeping the same day-of-month where the month is
  // long enough (clamped otherwise) so the selection always stays valid.
  const shiftMonth = (delta, refocus = false) => {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1);
    const day = Math.min(selected.getDate(), daysInMonth(next));
    if (refocus) restoreFocus.current = true;
    setCursor(next);
    setSelected(new Date(next.getFullYear(), next.getMonth(), day));
  };

  const goToday = () => {
    const now = startOfDay(new Date());
    setSelected(now);
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const moveFocus = (days) => {
    const next = new Date(selected);
    next.setDate(selected.getDate() + days);
    restoreFocus.current = true;
    selectDate(next);
  };

  const onGridKeyDown = (event) => {
    const column = (selected.getDay() + 6) % 7; // Monday = 0
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        moveFocus(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        moveFocus(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(-7);
        break;
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(7);
        break;
      case 'Home':
        event.preventDefault();
        moveFocus(-column);
        break;
      case 'End':
        event.preventDefault();
        moveFocus(6 - column);
        break;
      case 'PageUp':
        event.preventDefault();
        shiftMonth(-1, true);
        break;
      case 'PageDown':
        event.preventDefault();
        shiftMonth(1, true);
        break;
      default:
        break;
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    await deleteTask(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
  };

  const showLoading = loading && tasks.length === 0;
  const showError = !loading && Boolean(error);

  return (
    <div className="space-y-5">
      <PageHeader title="Calendar" description="Your tasks laid out by due date.">
        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[13px] font-medium text-ink">{monthLabel}</span>
          <IconButton label="Previous month" size="sm" onClick={() => shiftMonth(-1)}>
            <ChevronLeft size={16} aria-hidden="true" />
          </IconButton>
          <IconButton label="Next month" size="sm" onClick={() => shiftMonth(1)}>
            <ChevronRight size={16} aria-hidden="true" />
          </IconButton>
          <Button variant="secondary" size="sm" className="ml-1" onClick={goToday}>
            Today
          </Button>
        </div>
      </PageHeader>

      {showLoading ? (
        <LoadingState label="Loading your calendar…" />
      ) : showError ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section
            aria-label={monthLabel}
            className="min-w-0 rounded-lg border border-line bg-surface p-3 sm:p-4"
          >
            <div
              role="grid"
              aria-label={`${monthLabel} calendar`}
              onKeyDown={onGridKeyDown}
              className="flex flex-col gap-1"
            >
              <div role="row" className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    role="columnheader"
                    className="px-1 pb-1 text-[11px] font-medium uppercase tracking-wide text-muted"
                  >
                    {day}
                  </span>
                ))}
              </div>

              {weeks.map((week) => (
                <div role="row" key={week[0].key} className="grid grid-cols-7 gap-1">
                  {week.map(({ date, key, inMonth }) => {
                    const dayTasks = byDay[key] ?? [];
                    const shown = dayTasks.slice(0, CELL_LIMIT);
                    const extra = dayTasks.length - shown.length;
                    const isSelected = key === selectedKey;
                    const isTodayCell = key === todayKey;

                    return (
                      <div
                        role="gridcell"
                        key={key}
                        aria-selected={isSelected}
                        className="min-w-0"
                      >
                        <button
                          type="button"
                          ref={(node) => {
                            if (node) cellRefs.current.set(key, node);
                            else cellRefs.current.delete(key);
                          }}
                          tabIndex={isSelected ? 0 : -1}
                          aria-current={isTodayCell ? 'date' : undefined}
                          aria-label={describeDay(date, dayTasks.length, isTodayCell)}
                          onClick={() => selectDate(date)}
                          className={[
                            'flex h-full w-full min-w-0 flex-col gap-1 rounded-md border p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:shadow-focus',
                            'min-h-[56px] sm:min-h-[84px]',
                            isSelected
                              ? 'border-accent bg-accent-soft'
                              : inMonth
                                ? 'border-line bg-surface hover:bg-surface-muted/60'
                                : 'border-line/60 bg-surface-muted/40 hover:bg-surface-muted/70',
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'flex h-5 w-5 items-center justify-center rounded-full text-[12px] leading-none tabular-nums',
                              isTodayCell
                                ? 'bg-accent font-semibold text-white'
                                : isSelected
                                  ? 'font-semibold text-ink'
                                  : inMonth
                                    ? 'text-ink-soft'
                                    : 'text-muted/55',
                            ].join(' ')}
                          >
                            {date.getDate()}
                          </span>

                          {dayTasks.length ? (
                            <span className="flex w-full min-w-0 flex-col gap-0.5">
                              {shown.map((task) => (
                                <span key={task.id} className="flex min-w-0 items-center gap-1">
                                  <span
                                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass(task)}`}
                                    aria-hidden="true"
                                  />
                                  <span
                                    className={`hidden truncate text-[11px] leading-4 lg:block ${
                                      isCompleted(task)
                                        ? 'text-muted line-through'
                                        : 'text-ink-soft'
                                    }`}
                                  >
                                    {task.title}
                                  </span>
                                </span>
                              ))}
                              {extra > 0 ? (
                                <span className="pl-2.5 text-[10.5px] leading-4 text-muted">
                                  +{extra}
                                  <span className="hidden lg:inline"> more</span>
                                </span>
                              ) : null}
                            </span>
                          ) : null}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          <aside className="min-w-0 space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="min-w-0 truncate font-display text-[16px] font-medium tracking-[-0.01em] text-ink">
                {selectedLabel}
              </h2>
              <span className="shrink-0 text-[12px] tabular-nums text-muted">
                {selectedTasks.length} {selectedTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            {selectedTasks.length ? (
              <TaskList
                tasks={selectedTasks}
                onToggle={toggleComplete}
                showHeader={false}
                editable
                compact
                onEdit={openEditTask}
                onDelete={setPendingDelete}
                onPriorityChange={setTaskPriority}
                onStatusChange={setTaskStatus}
              />
            ) : (
              <div className="rounded-lg border border-line bg-surface">
                <EmptyState
                  icon={CalendarDays}
                  title="No tasks due"
                  hint="Nothing is scheduled for this date."
                />
              </div>
            )}
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this task?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently deleted. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        busy={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
