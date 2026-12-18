// Small, dependency-free helpers shared across task views.
// Tasks use the backend shape: { id, title, description, priority, status,
// dueDate, createdAt, updatedAt }. `completed` is derived from status === 'DONE'.

const DAY_MS = 24 * 60 * 60 * 1000;

export function isCompleted(task) {
  return task?.status === 'DONE';
}

export function startOfDay(value) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatFullDate(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// Local time-of-day for a due instant, e.g. "5:00 PM". Empty when there is no
// (valid) due date. Rendered in the viewer's own timezone.
export function formatDueTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

// Returns a short, human due label plus a tone used for colouring.
// Tasks without a due date get a neutral, muted label. The exact time of day
// is included for close-range dates; overdue labels stay compact.
export function dueMeta(iso) {
  if (!iso) return { label: 'No due date', tone: 'later', time: '' };

  const due = startOfDay(iso);
  const today = startOfDay(new Date());
  const diff = Math.round((due - today) / DAY_MS);
  const time = formatDueTime(iso);
  // A same-day task is overdue once its exact due time has passed.
  const past = new Date(iso).getTime() < Date.now();

  if (diff === 0) return { label: 'Today', tone: past ? 'overdue' : 'today', time };
  if (diff === 1) return { label: 'Tomorrow', tone: 'soon', time };
  if (diff === -1) return { label: 'Yesterday', tone: 'overdue', time: '' };
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, tone: 'overdue', time: '' };
  if (diff <= 7) return { label: `In ${diff} days`, tone: 'soon', time };

  return {
    label: new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    }),
    tone: 'later',
    time,
  };
}

export function isOverdue(task) {
  if (!task?.dueDate) return false;
  if (isCompleted(task)) return false;
  // Compare the exact instant so the due time is respected.
  return new Date(task.dueDate).getTime() < Date.now();
}

export function isToday(iso) {
  if (!iso) return false;
  return startOfDay(iso).getTime() === startOfDay(new Date()).getTime();
}

// Soonest first. Tasks without a due date sort to the end.
export function sortByDue(tasks) {
  return [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });
}

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 };

// Tasks without a due date sort to the end of every date-based comparison.
function dueTime(task) {
  return task?.dueDate ? new Date(task.dueDate).getTime() : Infinity;
}

// General-purpose ordering used by the My Tasks toolbar. `sort` is one of the
// SORT_OPTIONS values; anything unknown falls back to due-date order.
export function sortTasks(tasks, sort = 'due') {
  const list = [...tasks];

  if (sort === 'priority') {
    return list.sort(
      (a, b) =>
        (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9) ||
        dueTime(a) - dueTime(b)
    );
  }
  if (sort === 'title') {
    return list.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''));
  }
  if (sort === 'created') {
    return list.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
  }
  return list.sort((a, b) => dueTime(a) - dueTime(b));
}

// Client-side search + status/priority filtering over the loaded task list.
// status is one of 'All' | 'Active' | 'Completed'.
export function filterTasks(tasks, { query = '', status = 'All', priority = 'All' } = {}) {
  const q = query.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesQuery =
      !q ||
      task.title.toLowerCase().includes(q) ||
      (task.description ?? '').toLowerCase().includes(q);

    const done = isCompleted(task);
    const matchesStatus =
      status === 'All' ||
      (status === 'Active' && !done) ||
      (status === 'Completed' && done);

    const matchesPriority = priority === 'All' || task.priority === priority;

    return matchesQuery && matchesStatus && matchesPriority;
  });
}

// Aggregate counters derived from the loaded task list. Every value is a plain
// count of what the API returned — no estimated, projected, or historical data.
export function summarize(tasks) {
  const active = tasks.filter((t) => !isCompleted(t));
  const inProgress = active.filter((t) => t.status === 'IN_PROGRESS').length;
  return {
    total: tasks.length,
    active: active.length,
    todo: active.length - inProgress,
    inProgress,
    completed: tasks.filter(isCompleted).length,
    dueToday: active.filter((t) => isToday(t.dueDate)).length,
    overdue: active.filter(isOverdue).length,
  };
}
