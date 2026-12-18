import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import Checkbox from './Checkbox.jsx';
import DueDate from './DueDate.jsx';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import Menu from './ui/Menu.jsx';
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '../services/constants.js';
import { isCompleted } from '../services/taskUtils.js';

const PRIORITY_DOT = {
  HIGH: 'bg-priority-high',
  MEDIUM: 'bg-priority-medium',
  LOW: 'bg-priority-low',
};

// Shared geometry for both in-row popover triggers so priority and status
// columns read as one consistent control.
const triggerClass =
  'flex h-7 w-full items-center gap-1.5 rounded-md border border-transparent px-1.5 text-left text-[12.5px] text-ink-soft transition-colors hover:border-line hover:bg-surface-muted focus-visible:outline-none focus-visible:shadow-focus';

// Read-only lists show a quiet badge; editable rows swap in a popover menu so
// status/priority can be changed without a cramped native select.
function PriorityControl({ task, editable, onChange }) {
  if (!editable) return <PriorityBadge priority={task.priority} />;

  const items = PRIORITY_OPTIONS.map((option) => ({
    id: option.value,
    label: option.label,
    icon: () => (
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[option.value]}`} />
    ),
    selected: option.value === task.priority,
    onSelect: () => onChange(task.id, option.value),
  }));

  return (
    <Menu
      label={`Priority for ${task.title}`}
      items={items}
      align="end"
      className="w-full"
      trigger={
        <button
          type="button"
          className={triggerClass}
          aria-label={`Priority: ${PRIORITY_LABELS[task.priority]}. Change priority for ${task.title}`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              PRIORITY_DOT[task.priority] ?? 'bg-muted'
            }`}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate">
            {PRIORITY_LABELS[task.priority] ?? task.priority}
          </span>
          <ChevronDown size={13} className="shrink-0 text-muted" aria-hidden="true" />
        </button>
      }
    />
  );
}

function StatusControl({ task, editable, onChange }) {
  if (!editable) return <StatusBadge status={task.status} />;

  const items = STATUS_OPTIONS.map((option) => ({
    id: option.value,
    label: option.label,
    selected: option.value === task.status,
    onSelect: () => onChange(task.id, option.value),
  }));

  return (
    <Menu
      label={`Status for ${task.title}`}
      items={items}
      align="end"
      className="w-full"
      trigger={
        <button
          type="button"
          className={triggerClass}
          aria-label={`Status: ${STATUS_LABELS[task.status]}. Change status for ${task.title}`}
        >
          <span className="min-w-0 flex-1 truncate">
            {STATUS_LABELS[task.status] ?? task.status}
          </span>
          <ChevronDown size={13} className="shrink-0 text-muted" aria-hidden="true" />
        </button>
      }
    />
  );
}

// One task row. Desktop uses fixed-width meta columns so rows read as a table;
// on small screens — or inside a narrow container such as the calendar details
// panel — the meta wraps under the title instead.
export default function TaskRow({
  task,
  onToggle,
  editable = false,
  compact = false,
  onEdit,
  onDelete,
  onPriorityChange,
  onStatusChange,
}) {
  const done = isCompleted(task);

  return (
    <div className="group flex items-start gap-3 px-3.5 py-3 transition-colors hover:bg-surface-muted/60">
      <Checkbox
        checked={done}
        onChange={() => onToggle(task.id)}
        label={`Mark "${task.title}" as ${done ? 'incomplete' : 'complete'}`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p
              className={`truncate text-[14px] font-medium leading-5 ${
                done ? 'text-muted line-through' : 'text-ink'
              }`}
            >
              {task.title}
            </p>
            {task.description ? (
              <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-5 text-muted">
                {task.description}
              </p>
            ) : null}
          </div>

          <span className={compact ? 'shrink-0' : 'shrink-0 lg:hidden'}>
            <DueDate dueDate={task.dueDate} />
          </span>
        </div>

        <div
          className={`mt-2 flex flex-wrap items-center gap-2 ${compact ? '' : 'lg:hidden'}`}
        >
          <span className="w-[112px]">
            <PriorityControl task={task} editable={editable} onChange={onPriorityChange} />
          </span>
          <span className="w-[132px]">
            <StatusControl task={task} editable={editable} onChange={onStatusChange} />
          </span>
        </div>
      </div>

      <div className={`shrink-0 items-center gap-2 ${compact ? 'hidden' : 'hidden lg:flex'}`}>
        <span className="w-[136px]">
          <DueDate dueDate={task.dueDate} />
        </span>
        <span className="w-[104px]">
          <PriorityControl task={task} editable={editable} onChange={onPriorityChange} />
        </span>
        <span className="w-[132px]">
          <StatusControl task={task} editable={editable} onChange={onStatusChange} />
        </span>
      </div>

      {editable ? (
        <div className="flex shrink-0 items-center gap-0.5 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Pencil size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-priority-high/10 hover:text-priority-high focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
