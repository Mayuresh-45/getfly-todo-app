import { ArrowUpDown, ChevronDown } from 'lucide-react';
import Menu from './ui/Menu.jsx';
import SegmentedControl from './ui/SegmentedControl.jsx';
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
} from '../services/constants.js';

const STATUS_FILTERS = [
  { value: 'All', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'Completed', label: 'Completed' },
];

const PRIORITY_DOT = {
  HIGH: 'bg-priority-high',
  MEDIUM: 'bg-priority-medium',
  LOW: 'bg-priority-low',
};

// Matches the toolbar's control height so the filter cluster reads as one row.
const controlTrigger =
  'inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-[12.5px] text-ink-soft transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:shadow-focus';

// Status segmented control + priority popover + sort popover. All three filter
// or order the loaded tasks and share the Phase 1 primitives.
export default function TaskFilters({ status, onStatus, priority, onPriority, sort, onSort }) {
  const priorityLabel =
    priority === 'All' ? 'All priorities' : `${PRIORITY_LABELS[priority]} priority`;
  const sortLabel = SORT_OPTIONS.find((option) => option.value === sort)?.label ?? 'Due date';

  const priorityItems = [
    {
      id: 'All',
      label: 'All priorities',
      selected: priority === 'All',
      onSelect: () => onPriority('All'),
    },
    'separator',
    ...PRIORITY_OPTIONS.map((option) => ({
      id: option.value,
      label: option.label,
      icon: () => (
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[option.value]}`} />
      ),
      selected: priority === option.value,
      onSelect: () => onPriority(option.value),
    })),
  ];

  const sortItems = SORT_OPTIONS.map((option) => ({
    id: option.value,
    label: option.label,
    selected: sort === option.value,
    onSelect: () => onSort(option.value),
  }));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl
        label="Filter tasks by status"
        size="sm"
        className="h-9"
        options={STATUS_FILTERS}
        value={status}
        onChange={onStatus}
      />

      <Menu
        label="Filter by priority"
        align="end"
        items={priorityItems}
        trigger={
          <button
            type="button"
            className={controlTrigger}
            aria-label={`Priority filter: ${priorityLabel}`}
          >
            {priority !== 'All' ? (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[priority]}`}
                aria-hidden="true"
              />
            ) : null}
            <span>{priorityLabel}</span>
            <ChevronDown size={13} className="text-muted" aria-hidden="true" />
          </button>
        }
      />

      <Menu
        label="Sort tasks"
        align="end"
        items={sortItems}
        trigger={
          <button type="button" className={controlTrigger} aria-label={`Sort by ${sortLabel}`}>
            <ArrowUpDown size={13} className="text-muted" aria-hidden="true" />
            <span>{sortLabel}</span>
            <ChevronDown size={13} className="text-muted" aria-hidden="true" />
          </button>
        }
      />
    </div>
  );
}
