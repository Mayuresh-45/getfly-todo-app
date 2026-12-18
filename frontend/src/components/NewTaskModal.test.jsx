import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Drive the modal with a stubbed TasksContext. `taskForm` is swappable so each
// test can open the dialog in "create" or "edit" mode.
const h = vi.hoisted(() => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  closeTaskForm: vi.fn(),
  taskForm: { open: true, task: null },
}));

vi.mock('../context/TasksContext.jsx', () => ({
  useTasks: () => ({
    taskForm: h.taskForm,
    closeTaskForm: h.closeTaskForm,
    createTask: h.createTask,
    updateTask: h.updateTask,
  }),
}));

import NewTaskModal from './NewTaskModal.jsx';

// The suite pins TZ=Asia/Kolkata (see vite.config.js), so every local<->UTC
// expectation below is deterministic and can be written as a literal.
const IST_OFFSET_MINUTES = -330;

const baseTask = (overrides = {}) => ({
  id: 't1',
  title: 'Existing task',
  description: '',
  priority: 'MEDIUM',
  status: 'TODO',
  dueDate: null,
  ...overrides,
});

function open(form) {
  h.taskForm = form;
  return render(<NewTaskModal />);
}

const submit = (label) => userEvent.click(screen.getByRole('button', { name: label }));
// createTask(payload) -> arg 0; updateTask(id, payload) -> arg 1.
const createdPayload = () => h.createTask.mock.calls[0][0];
const updatedPayload = () => h.updateTask.mock.calls[0][1];

beforeEach(() => {
  vi.clearAllMocks();
  h.createTask.mockResolvedValue({ id: 'new' });
  h.updateTask.mockResolvedValue({ id: 't1' });
  h.taskForm = { open: true, task: null };
});

describe('pinned test timezone', () => {
  it('runs in Asia/Kolkata (UTC+05:30)', () => {
    expect(new Date('2030-06-15T06:30:00.000Z').getTimezoneOffset()).toBe(IST_OFFSET_MINUTES);
  });
});

describe('NewTaskModal — creating a task', () => {
  it('sends the chosen local date + time as a UTC instant', async () => {
    const user = userEvent.setup();
    open({ open: true, task: null });

    await user.type(screen.getByLabelText(/^Title/), 'Standup');
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2030-01-15' } });
    fireEvent.change(screen.getByLabelText('Due time'), { target: { value: '09:30' } });
    await submit('Add task');

    await waitFor(() => expect(h.createTask).toHaveBeenCalledTimes(1));
    expect(createdPayload().dueDate).toBe(
      new Date(2030, 0, 15, 9, 30, 0, 0).toISOString()
    );
  });

  it('maps local midnight across the date boundary to the previous UTC day', async () => {
    const user = userEvent.setup();
    open({ open: true, task: null });

    await user.type(screen.getByLabelText(/^Title/), 'New year');
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2030-01-01' } });
    fireEvent.change(screen.getByLabelText('Due time'), { target: { value: '00:00' } });
    await submit('Add task');

    await waitFor(() => expect(h.createTask).toHaveBeenCalledTimes(1));
    // 2030-01-01 00:00 IST == 2029-12-31T18:30Z
    expect(createdPayload().dueDate).toBe('2029-12-31T18:30:00.000Z');
  });

  it('keeps a late local time on the same UTC day', async () => {
    const user = userEvent.setup();
    open({ open: true, task: null });

    await user.type(screen.getByLabelText(/^Title/), 'Late');
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2030-01-01' } });
    fireEvent.change(screen.getByLabelText('Due time'), { target: { value: '23:59' } });
    await submit('Add task');

    await waitFor(() => expect(h.createTask).toHaveBeenCalledTimes(1));
    expect(createdPayload().dueDate).toBe('2030-01-01T18:29:00.000Z');
  });

  it('creates a task with no due date when the date is cleared', async () => {
    const user = userEvent.setup();
    open({ open: true, task: null });

    await user.type(screen.getByLabelText(/^Title/), 'Someday');
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '' } });
    await submit('Add task');

    await waitFor(() => expect(h.createTask).toHaveBeenCalledTimes(1));
    expect(createdPayload().dueDate).toBeNull();
  });
});

describe('NewTaskModal — editing an existing task', () => {
  it('seeds the form with the stored instant shown in local time', () => {
    open({ open: true, task: baseTask({ dueDate: '2030-01-15T09:30:00.000Z' }) });

    expect(screen.getByLabelText('Due date')).toHaveValue('2030-01-15');
    expect(screen.getByLabelText('Due time')).toHaveValue('15:00'); // 09:30Z -> 15:00 IST
  });

  it('preserves the existing due time when it is not changed', async () => {
    const user = userEvent.setup();
    open({ open: true, task: baseTask({ dueDate: '2030-01-15T09:30:00.000Z' }) });

    await user.clear(screen.getByLabelText(/^Title/));
    await user.type(screen.getByLabelText(/^Title/), 'Renamed');
    await submit('Save changes');

    await waitFor(() => expect(h.updateTask).toHaveBeenCalledTimes(1));
    const [id, payload] = h.updateTask.mock.calls[0];
    expect(id).toBe('t1');
    expect(payload.dueDate).toBe('2030-01-15T09:30:00.000Z');
  });

  it('preserves the time of day when only the date is changed', async () => {
    const user = userEvent.setup();
    open({ open: true, task: baseTask({ dueDate: '2030-01-15T09:30:00.000Z' }) });

    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2030-02-20' } });
    await submit('Save changes');

    await waitFor(() => expect(h.updateTask).toHaveBeenCalledTimes(1));
    // Same 15:00 local clock time, new day -> 09:30Z on 20 Feb.
    expect(updatedPayload().dueDate).toBe('2030-02-20T09:30:00.000Z');
  });

  it('uses a newly chosen time when the time is changed', async () => {
    const user = userEvent.setup();
    open({ open: true, task: baseTask({ dueDate: '2030-01-15T09:30:00.000Z' }) });

    fireEvent.change(screen.getByLabelText('Due time'), { target: { value: '08:00' } });
    await submit('Save changes');

    await waitFor(() => expect(h.updateTask).toHaveBeenCalledTimes(1));
    expect(updatedPayload().dueDate).toBe(
      new Date(2030, 0, 15, 8, 0, 0, 0).toISOString()
    );
  });

  it('keeps a task without a due date at null', async () => {
    const user = userEvent.setup();
    open({ open: true, task: baseTask({ dueDate: null }) });

    expect(screen.getByLabelText('Due date')).toHaveValue('');
    expect(screen.getByLabelText('Due time')).toBeDisabled();
    await submit('Save changes');

    await waitFor(() => expect(h.updateTask).toHaveBeenCalledTimes(1));
    expect(updatedPayload().dueDate).toBeNull();
  });

  it('round-trips a legacy date-only task (midnight UTC) without shifting it', async () => {
    const user = userEvent.setup();
    open({ open: true, task: baseTask({ dueDate: '2030-03-10T00:00:00.000Z' }) });

    // Shown in local time: 00:00Z -> 05:30 IST on the same calendar day.
    expect(screen.getByLabelText('Due date')).toHaveValue('2030-03-10');
    expect(screen.getByLabelText('Due time')).toHaveValue('05:30');
    await submit('Save changes');

    await waitFor(() => expect(h.updateTask).toHaveBeenCalledTimes(1));
    expect(updatedPayload().dueDate).toBe('2030-03-10T00:00:00.000Z');
  });
});
