import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Field from './ui/Field.jsx';
import Input from './ui/Input.jsx';
import Textarea from './ui/Textarea.jsx';
import Button from './ui/Button.jsx';
import SegmentedControl from './ui/SegmentedControl.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../services/constants.js';

const labelClass = 'mb-1.5 block text-[12.5px] font-medium text-ink-soft';

const PRIORITY_DOT = {
  HIGH: 'bg-priority-high',
  MEDIUM: 'bg-priority-medium',
  LOW: 'bg-priority-low',
};

const PRIORITY_CHOICES = PRIORITY_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
  dot: PRIORITY_DOT[option.value],
}));

const STATUS_CHOICES = STATUS_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

const QUICK_DATES = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'week', label: 'Next week' },
  { id: 'none', label: 'No date' },
];

// ISO date -> "YYYY-MM-DD" for <input type="date">; empty when there is no date.
function toInputDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// Fallback time (local) for date-only input, matching the previous behaviour.
const DEFAULT_DUE_TIME = '17:00';

// ISO date -> "HH:MM" in the browser's local timezone; empty when there is no
// date. Used to seed the edit form so the stored UTC instant is shown back in
// the user's own timezone.
function toInputTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// Local "YYYY-MM-DD" + "HH:MM" -> the exact instant as an ISO UTC string.
// An empty date means "no due date"; a missing time falls back to 17:00 local,
// so tasks that only specify a date keep behaving exactly as before.
function combineDateAndTime(dateValue, timeValue) {
  if (!dateValue) return null;
  const [y, m, d] = dateValue.split('-').map(Number);
  const [hours, minutes] = (timeValue || DEFAULT_DUE_TIME).split(':').map(Number);
  return new Date(y, m - 1, d, hours || 0, minutes || 0, 0, 0).toISOString();
}

function quickDateValue(id) {
  if (id === 'none') return '';
  const d = new Date();
  if (id === 'tomorrow') d.setDate(d.getDate() + 1);
  if (id === 'week') d.setDate(d.getDate() + 7);
  return toInputDate(d);
}

function emptyDraft() {
  return {
    title: '',
    description: '',
    dueDate: toInputDate(new Date()),
    dueTime: DEFAULT_DUE_TIME,
    priority: 'MEDIUM',
    status: 'TODO',
  };
}

export default function NewTaskModal() {
  const { taskForm, closeTaskForm, createTask, updateTask } = useTasks();
  const editing = Boolean(taskForm.task);

  const [draft, setDraft] = useState(emptyDraft);
  const [titleError, setTitleError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Re-seed the form each time the dialog opens (create = blank, edit = task).
  useEffect(() => {
    if (!taskForm.open) return;
    setTitleError('');
    setFormError('');
    setSubmitting(false);
    if (taskForm.task) {
      setDraft({
        title: taskForm.task.title ?? '',
        description: taskForm.task.description ?? '',
        dueDate: toInputDate(taskForm.task.dueDate),
        dueTime: toInputTime(taskForm.task.dueDate) || DEFAULT_DUE_TIME,
        priority: taskForm.task.priority ?? 'MEDIUM',
        status: taskForm.task.status ?? 'TODO',
      });
    } else {
      setDraft(emptyDraft());
    }
  }, [taskForm]);

  const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const update = (key) => (e) => {
    if (key === 'title' && titleError) setTitleError('');
    set(key, e.target.value);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const title = draft.title.trim();
    if (!title) {
      setTitleError('A task needs a title.');
      return;
    }

    const payload = {
      title,
      description: draft.description.trim(),
      dueDate: combineDateAndTime(draft.dueDate, draft.dueTime),
      priority: draft.priority,
      status: draft.status,
    };

    setTitleError('');
    setFormError('');
    setSubmitting(true);
    try {
      if (editing) {
        await updateTask(taskForm.task.id, payload);
      } else {
        await createTask(payload);
      }
      closeTaskForm();
    } catch (err) {
      setFormError(err?.message || 'Could not save the task. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={taskForm.open}
      onClose={closeTaskForm}
      title={editing ? 'Edit task' : 'New task'}
      description={editing ? 'Update the details for this task.' : 'Add a task to your list.'}
      footer={
        <>
          <Button variant="secondary" onClick={closeTaskForm} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" loading={submitting}>
            {editing ? 'Save changes' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="space-y-4">
        <Field label="Title" required error={titleError}>
          <Input
            id="task-title"
            autoFocus
            value={draft.title}
            onChange={update('title')}
            placeholder="e.g. Review the onboarding checklist"
          />
        </Field>

        <Field label="Description" hint="Optional — add context or a short note.">
          <Textarea
            id="task-desc"
            rows={3}
            value={draft.description}
            onChange={update('description')}
            placeholder="Add a short note or context."
          />
        </Field>

        <div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Due date">
              <Input
                id="task-due"
                type="date"
                value={draft.dueDate}
                onChange={update('dueDate')}
              />
            </Field>
            <Field
              label="Due time"
              hint={
                draft.dueDate
                  ? 'Leave blank to use 5:00 PM.'
                  : 'Set a due date first.'
              }
            >
              <Input
                id="task-due-time"
                type="time"
                value={draft.dueTime}
                onChange={update('dueTime')}
                disabled={!draft.dueDate}
              />
            </Field>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_DATES.map((quick) => {
              const value = quickDateValue(quick.id);
              const active = draft.dueDate === value;
              return (
                <button
                  key={quick.id}
                  type="button"
                  onClick={() => set('dueDate', value)}
                  aria-pressed={active}
                  className={[
                    'h-7 rounded-md border px-2 text-[12px] transition-colors focus-visible:outline-none focus-visible:shadow-focus',
                    active
                      ? 'border-accent bg-accent-soft font-medium text-accent-strong'
                      : 'border-line bg-surface text-ink-soft hover:bg-surface-muted',
                  ].join(' ')}
                >
                  {quick.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className={labelClass}>Priority</p>
          <SegmentedControl
            label="Priority"
            size="md"
            options={PRIORITY_CHOICES}
            value={draft.priority}
            onChange={(value) => set('priority', value)}
          />
        </div>

        <div>
          <p className={labelClass}>Status</p>
          <SegmentedControl
            label="Status"
            size="md"
            options={STATUS_CHOICES}
            value={draft.status}
            onChange={(value) => set('status', value)}
          />
        </div>

        {formError ? (
          <p role="alert" className="text-[12px] text-priority-high">
            {formError}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
