// Shared task enums. These values MUST match the backend Mongoose enums in
// backend/src/models/Task.js (TASK_PRIORITIES / TASK_STATUSES).

export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export const STATUS_LABELS = {
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

// Display order for pickers (most urgent first), value + human label.
export const PRIORITY_OPTIONS = [
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
];

export const STATUS_OPTIONS = [
  { value: 'TODO', label: 'Todo' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
];

export const DEFAULT_PRIORITY = 'MEDIUM';
export const DEFAULT_STATUS = 'TODO';

// Ordering options for the My Tasks toolbar. `due` is the natural default
// (soonest first), matching the pre-existing sortByDue behaviour.
export const SORT_OPTIONS = [
  { value: 'due', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
  { value: 'created', label: 'Recently added' },
];

export const DEFAULT_SORT = 'due';
