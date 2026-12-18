import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  dueMeta,
  formatDueTime,
  isOverdue,
  isToday,
  summarize,
  sortByDue,
} from './taskUtils.js';

// Freeze "now" so every expectation is deterministic regardless of when the
// suite runs. All dates below are built in local time to match dueMeta.
const NOW = new Date(2030, 5, 15, 12, 0, 0); // 15 Jun 2030, 12:00 local
const at = (y, m, d, h, min = 0) => new Date(y, m, d, h, min, 0, 0).toISOString();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('formatDueTime', () => {
  it('formats a valid instant and returns empty for missing/invalid input', () => {
    expect(formatDueTime(at(2030, 5, 15, 9, 30))).not.toBe('');
    expect(formatDueTime(null)).toBe('');
    expect(formatDueTime('not-a-date')).toBe('');
  });
});

describe('dueMeta (date + time)', () => {
  it('marks a same-day task overdue once its time has passed', () => {
    const meta = dueMeta(at(2030, 5, 15, 9, 0));
    expect(meta.label).toBe('Today');
    expect(meta.tone).toBe('overdue');
    expect(meta.time).not.toBe('');
  });

  it('keeps a later-today task as "today", not overdue', () => {
    const meta = dueMeta(at(2030, 5, 15, 18, 0));
    expect(meta.label).toBe('Today');
    expect(meta.tone).toBe('today');
    expect(meta.time).not.toBe('');
  });

  it('labels tomorrow / in N days and shows the time', () => {
    expect(dueMeta(at(2030, 5, 16, 9, 0))).toMatchObject({ label: 'Tomorrow', tone: 'soon' });
    expect(dueMeta(at(2030, 5, 20, 9, 0))).toMatchObject({ label: 'In 5 days', tone: 'soon' });
    expect(dueMeta(at(2030, 5, 16, 9, 0)).time).not.toBe('');
  });

  it('labels past days as overdue and drops the time for compactness', () => {
    expect(dueMeta(at(2030, 5, 14, 9, 0))).toMatchObject({ label: 'Yesterday', tone: 'overdue' });
    expect(dueMeta(at(2030, 5, 10, 9, 0))).toMatchObject({ label: '5d overdue', tone: 'overdue' });
  });

  it('handles tasks without a due date', () => {
    expect(dueMeta(null)).toEqual({ label: 'No due date', tone: 'later', time: '' });
  });
});

describe('isOverdue (exact instant)', () => {
  it('is true only once the exact due time has passed', () => {
    expect(isOverdue({ status: 'TODO', dueDate: at(2030, 5, 15, 9, 0) })).toBe(true);
    expect(isOverdue({ status: 'TODO', dueDate: at(2030, 5, 15, 18, 0) })).toBe(false);
  });

  it('ignores completed tasks and tasks with no due date', () => {
    expect(isOverdue({ status: 'DONE', dueDate: at(2030, 5, 15, 9, 0) })).toBe(false);
    expect(isOverdue({ status: 'TODO', dueDate: null })).toBe(false);
  });
});

describe('isToday', () => {
  it('compares the local calendar day', () => {
    expect(isToday(at(2030, 5, 15, 23, 0))).toBe(true);
    expect(isToday(at(2030, 5, 16, 0, 0))).toBe(false);
    expect(isToday(null)).toBe(false);
  });
});

describe('sortByDue', () => {
  it('orders soonest first and pushes tasks with no date to the end', () => {
    const tasks = [
      { id: 'c', dueDate: null },
      { id: 'b', dueDate: at(2030, 5, 20, 9, 0) },
      { id: 'a', dueDate: at(2030, 5, 16, 9, 0) },
    ];
    expect(sortByDue(tasks).map((t) => t.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('summarize', () => {
  it('counts overdue using the exact due time', () => {
    const tasks = [
      { id: '1', status: 'TODO', dueDate: at(2030, 5, 15, 9, 0) }, // overdue
      { id: '2', status: 'TODO', dueDate: at(2030, 5, 15, 18, 0) }, // today, not overdue
      { id: '3', status: 'DONE', dueDate: at(2030, 5, 10, 9, 0) }, // completed
      { id: '4', status: 'TODO', dueDate: null }, // no date
    ];
    const result = summarize(tasks);
    expect(result.total).toBe(4);
    expect(result.completed).toBe(1);
    expect(result.overdue).toBe(1);
    expect(result.dueToday).toBe(2);
  });
});

// The overdue check compares the exact instant, so the moment a task flips from
// upcoming to overdue is the due time itself (strictly-greater comparison).
describe('overdue boundary at the exact due time', () => {
  it('is not overdue at the due instant, and is overdue one second later', () => {
    const due = new Date(2030, 5, 15, 12, 0, 0); // == NOW

    expect(isOverdue({ status: 'TODO', dueDate: due.toISOString() })).toBe(false);
    expect(dueMeta(due.toISOString()).tone).toBe('today');

    vi.advanceTimersByTime(1000);

    expect(isOverdue({ status: 'TODO', dueDate: due.toISOString() })).toBe(true);
    expect(dueMeta(due.toISOString()).tone).toBe('overdue');
  });

  it('stays upcoming one second before the due time', () => {
    const soon = new Date(NOW.getTime() + 1000);

    expect(isOverdue({ status: 'TODO', dueDate: soon.toISOString() })).toBe(false);

    vi.advanceTimersByTime(2000);

    expect(isOverdue({ status: 'TODO', dueDate: soon.toISOString() })).toBe(true);
  });

  it('treats a legacy date-only instant (midnight UTC) as overdue once past', () => {
    expect(isOverdue({ status: 'TODO', dueDate: '2030-03-10T00:00:00.000Z' })).toBe(true);
  });
});

// Pinned to Asia/Kolkata (UTC+05:30) via vite.config.js — see NewTaskModal.test.jsx.
describe('timezone conversion (Asia/Kolkata, UTC+05:30)', () => {
  it('uses the pinned offset', () => {
    expect(new Date('2030-06-15T06:30:00.000Z').getTimezoneOffset()).toBe(-330);
  });

  it('renders a UTC instant in local time', () => {
    // 06:30Z -> 12:00 local.
    expect(formatDueTime('2030-06-15T06:30:00.000Z')).toMatch(/12:00/);
  });

  it('crosses the date boundary for local midnight and late evening', () => {
    // Local midnight on New Year's Day belongs to the previous UTC day.
    expect(new Date(2030, 0, 1, 0, 0).toISOString()).toBe('2029-12-31T18:30:00.000Z');
    // A late local time stays on the same UTC day.
    expect(new Date(2030, 0, 1, 23, 59).toISOString()).toBe('2030-01-01T18:29:00.000Z');
  });
});
