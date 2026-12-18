// Compact metric strip — one bordered row of real counts from the task list,
// rather than a wall of stat cards. The dot gives each measure a quiet
// identity without pulling attention away from the number.
const METRICS = [
  { key: 'total', label: 'Total tasks', dot: 'bg-line-strong', tone: 'text-ink' },
  { key: 'todo', label: 'To do', dot: 'bg-muted', tone: 'text-ink' },
  { key: 'inProgress', label: 'In progress', dot: 'bg-accent', tone: 'text-accent-strong' },
  { key: 'completed', label: 'Completed', dot: 'bg-success', tone: 'text-success' },
];

// 2 columns on small screens, a single row from sm up. Dividers are declared
// per cell so the grid reads as one table at both breakpoints.
const SEAMS = [
  '',
  'border-l',
  'border-t sm:border-t-0 sm:border-l',
  'border-l border-t sm:border-t-0',
];

export default function SummaryStrip({ summary }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface sm:grid-cols-4">
      {METRICS.map((metric, index) => (
        <div
          key={metric.key}
          className={`flex flex-col gap-1.5 border-line px-4 py-3.5 ${SEAMS[index]}`}
        >
          <span
            className={`text-[22px] font-semibold leading-none tabular-nums ${metric.tone}`}
          >
            {summary[metric.key] ?? 0}
          </span>
          <span className="flex items-center gap-1.5 text-[12px] text-muted">
            <span className={`h-1.5 w-1.5 rounded-full ${metric.dot}`} aria-hidden="true" />
            {metric.label}
          </span>
        </div>
      ))}
    </div>
  );
}
