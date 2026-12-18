import TaskRow from './TaskRow.jsx';

// Column header mirrors the row structure so the meta aligns across the list.
function ListHeader({ editable }) {
  return (
    <div className="hidden items-center gap-3 border-b border-line px-3.5 py-2 text-[11px] font-medium uppercase tracking-wide text-muted lg:flex">
      <span className="h-[18px] w-[18px]" aria-hidden="true" />
      <span className="flex-1">Task</span>
      <div className="flex shrink-0 items-center gap-2">
        <span className="w-[104px]">Due</span>
        <span className="w-[104px]">Priority</span>
        <span className="w-[132px]">Status</span>
      </div>
      {editable ? <span className="w-[64px]" aria-hidden="true" /> : null}
    </div>
  );
}

export default function TaskList({
  tasks,
  onToggle,
  showHeader = true,
  editable = false,
  compact = false,
  onEdit,
  onDelete,
  onPriorityChange,
  onStatusChange,
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      {showHeader && !compact ? <ListHeader editable={editable} /> : null}
      <ul className="divide-y divide-line">
        {tasks.map((task) => (
          <li key={task.id}>
            <TaskRow
              task={task}
              onToggle={onToggle}
              editable={editable}
              compact={compact}
              onEdit={onEdit}
              onDelete={onDelete}
              onPriorityChange={onPriorityChange}
              onStatusChange={onStatusChange}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
