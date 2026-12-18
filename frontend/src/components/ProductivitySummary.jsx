// Progress read-out. Every figure comes straight from the loaded task list —
// the API keeps no history, so nothing here implies a time range or a trend.
export default function ProductivitySummary({ summary }) {
  const { total, completed, active, overdue } = summary;
  const rate = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section className="rounded-lg border border-line bg-surface px-4 py-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-ink">Progress</h2>
        <span className="text-[13px] font-medium tabular-nums text-accent-strong">
          {total ? `${rate}%` : '—'}
        </span>
      </div>

      <div
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
        role="img"
        aria-label={`${completed} of ${total} tasks completed`}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${rate}%` }}
        />
      </div>

      <p className="mt-2 text-[12.5px] leading-5 text-muted">
        {total === 0
          ? 'No tasks yet — create one to start tracking progress.'
          : `${completed} of ${total} tasks completed. ${active} still open.`}
      </p>

      {overdue > 0 ? (
        <p className="mt-1 text-[12.5px] leading-5 text-priority-high">
          {overdue} task{overdue === 1 ? '' : 's'} overdue.
        </p>
      ) : null}
    </section>
  );
}
