import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';
import Task from '../src/models/Task.js';
import { clearTestDB, connectTestDB, disconnectTestDB } from './helpers.js';

async function register(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Task Owner', email, password: 'password123' });
  return res.body.token;
}

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(connectTestDB);
afterAll(disconnectTestDB);
beforeEach(clearTestDB);

describe('task due date and time', () => {
  it('creates a task with an exact date + time and returns it as an ISO UTC instant', async () => {
    const token = await register('owner@example.com');
    const dueDate = '2030-01-15T09:30:00.000Z';

    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Standup', dueDate, priority: 'HIGH' });

    expect(res.status).toBe(201);
    expect(res.body.task.dueDate).toBe(dueDate);

    // The exact instant (including time) is persisted, not truncated to a day.
    const stored = await Task.findById(res.body.task.id);
    expect(stored.dueDate.toISOString()).toBe(dueDate);
  });

  it('updates the due time and persists the new instant', async () => {
    const token = await register('owner@example.com');

    const created = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Review', dueDate: '2030-02-01T08:00:00.000Z' });

    const updated = await request(app)
      .put(`/api/tasks/${created.body.task.id}`)
      .set(authHeader(token))
      .send({ dueDate: '2030-02-01T18:45:00.000Z' });

    expect(updated.status).toBe(200);
    expect(updated.body.task.dueDate).toBe('2030-02-01T18:45:00.000Z');

    const stored = await Task.findById(created.body.task.id);
    expect(stored.dueDate.toISOString()).toBe('2030-02-01T18:45:00.000Z');
  });

  it('keeps working for tasks with no due date (null)', async () => {
    const token = await register('owner@example.com');

    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Someday', dueDate: null });

    expect(res.status).toBe(201);
    expect(res.body.task.dueDate).toBeNull();

    const stored = await Task.findById(res.body.task.id);
    expect(stored.dueDate).toBeNull();
  });

  it('stays backward compatible with legacy date-only strings', async () => {
    const token = await register('owner@example.com');

    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Legacy', dueDate: '2030-03-10' });

    expect(res.status).toBe(201);
    // A date-only string still parses to a valid instant (midnight UTC).
    expect(new Date(res.body.task.dueDate).toISOString()).toBe(
      '2030-03-10T00:00:00.000Z'
    );
  });

  it('rejects an invalid due date/time value', async () => {
    const token = await register('owner@example.com');

    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Bad date', dueDate: 'not-a-date' });

    expect(res.status).toBe(400);
  });

  it('leaves the due time untouched when a partial update omits dueDate', async () => {
    const token = await register('owner@example.com');

    const created = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Keep my time', dueDate: '2030-04-01T10:15:00.000Z' });

    const updated = await request(app)
      .put(`/api/tasks/${created.body.task.id}`)
      .set(authHeader(token))
      .send({ title: 'Renamed only' });

    expect(updated.status).toBe(200);
    expect(updated.body.task.title).toBe('Renamed only');
    expect(new Date(updated.body.task.dueDate).toISOString()).toBe(
      '2030-04-01T10:15:00.000Z'
    );
  });

  it('persists a midnight-UTC boundary instant exactly', async () => {
    const token = await register('owner@example.com');

    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'New year', dueDate: '2030-01-01T00:00:00.000Z' });

    expect(res.body.task.dueDate).toBe('2030-01-01T00:00:00.000Z');

    const stored = await Task.findById(res.body.task.id);
    expect(stored.dueDate.toISOString()).toBe('2030-01-01T00:00:00.000Z');
  });

  it('can clear a due date back to null on update', async () => {
    const token = await register('owner@example.com');

    const created = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Has a date', dueDate: '2030-05-05T12:00:00.000Z' });

    const updated = await request(app)
      .put(`/api/tasks/${created.body.task.id}`)
      .set(authHeader(token))
      .send({ dueDate: null });

    expect(updated.status).toBe(200);
    expect(updated.body.task.dueDate).toBeNull();
  });
});

describe('task ownership isolation', () => {
  it('scopes list, read, update and delete to the authenticated owner', async () => {
    const tokenA = await register('a@example.com');
    const tokenB = await register('b@example.com');

    const created = await request(app)
      .post('/api/tasks')
      .set(authHeader(tokenA))
      .send({ title: "A's task", dueDate: '2030-01-01T12:00:00.000Z' });
    const id = created.body.task.id;

    const listB = await request(app).get('/api/tasks').set(authHeader(tokenB));
    expect(listB.body.tasks).toHaveLength(0);

    const readB = await request(app).get(`/api/tasks/${id}`).set(authHeader(tokenB));
    expect(readB.status).toBe(404);

    const updateB = await request(app)
      .put(`/api/tasks/${id}`)
      .set(authHeader(tokenB))
      .send({ title: 'hijacked' });
    expect(updateB.status).toBe(404);

    const deleteB = await request(app).delete(`/api/tasks/${id}`).set(authHeader(tokenB));
    expect(deleteB.status).toBe(404);

    // A's task is intact.
    const readA = await request(app).get(`/api/tasks/${id}`).set(authHeader(tokenA));
    expect(readA.status).toBe(200);
    expect(readA.body.task.title).toBe("A's task");
  });

  it('requires authentication for task endpoints', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it('completes and reopens a task through status updates', async () => {
    const token = await register('owner@example.com');
    const created = await request(app)
      .post('/api/tasks')
      .set(authHeader(token))
      .send({ title: 'Toggle me' });
    const id = created.body.task.id;

    const done = await request(app)
      .put(`/api/tasks/${id}`)
      .set(authHeader(token))
      .send({ status: 'DONE' });
    expect(done.body.task.status).toBe('DONE');

    const reopened = await request(app)
      .put(`/api/tasks/${id}`)
      .set(authHeader(token))
      .send({ status: 'TODO' });
    expect(reopened.body.task.status).toBe('TODO');
  });

  it('supports search and filters on the server', async () => {
    const token = await register('owner@example.com');
    const post = (body) =>
      request(app).post('/api/tasks').set(authHeader(token)).send(body);

    await post({ title: 'Write report', priority: 'HIGH' });
    await post({ title: 'Buy milk', priority: 'LOW', status: 'DONE' });

    const search = await request(app)
      .get('/api/tasks?search=report')
      .set(authHeader(token));
    expect(search.body.tasks).toHaveLength(1);
    expect(search.body.tasks[0].title).toBe('Write report');

    const high = await request(app)
      .get('/api/tasks?priority=HIGH')
      .set(authHeader(token));
    expect(high.body.tasks).toHaveLength(1);

    const done = await request(app)
      .get('/api/tasks?status=DONE')
      .set(authHeader(token));
    expect(done.body.tasks).toHaveLength(1);
    expect(done.body.tasks[0].title).toBe('Buy milk');
  });
});
