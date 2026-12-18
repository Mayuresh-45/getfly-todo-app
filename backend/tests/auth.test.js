import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';
import User from '../src/models/User.js';
import { clearTestDB, connectTestDB, disconnectTestDB } from './helpers.js';

const BASE = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'password123' };

async function register(overrides = {}) {
  return request(app).post('/api/auth/register').send({ ...BASE, ...overrides });
}

beforeAll(connectTestDB);
afterAll(disconnectTestDB);
beforeEach(clearTestDB);

describe('authentication', () => {
  it('registers a user and returns a token with a safe user shape', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ name: BASE.name, email: BASE.email });
    expect(res.body.user.password).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain(BASE.password);
  });

  it('logs in with valid credentials and rejects a wrong password', async () => {
    await register();

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: BASE.email, password: BASE.password });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: BASE.email, password: 'wrong-password' });
    expect(bad.status).toBe(401);
  });

  it('restores the session via GET /me and rejects requests without a token', async () => {
    const { body } = await register();

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(BASE.email);

    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(401);
  });
});

describe('profile update (PUT /api/auth/me)', () => {
  it('updates the name and persists it to MongoDB', async () => {
    const { body } = await register();

    const res = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ name: 'Ada Byron' });

    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Ada Byron');
    expect(res.body.user.password).toBeUndefined();

    const stored = await User.findOne({ email: BASE.email });
    expect(stored.name).toBe('Ada Byron');

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`);
    expect(me.body.user.name).toBe('Ada Byron');
  });

  it('trims the name and rejects empty or over-long input', async () => {
    const { body } = await register();
    const auth = { Authorization: `Bearer ${body.token}` };

    const trimmed = await request(app)
      .put('/api/auth/me')
      .set(auth)
      .send({ name: '   Grace Hopper   ' });
    expect(trimmed.status).toBe(200);
    expect(trimmed.body.user.name).toBe('Grace Hopper');

    const empty = await request(app).put('/api/auth/me').set(auth).send({ name: '   ' });
    expect(empty.status).toBe(400);

    const tooLong = await request(app)
      .put('/api/auth/me')
      .set(auth)
      .send({ name: 'x'.repeat(81) });
    expect(tooLong.status).toBe(400);
  });

  it('rejects unauthenticated profile updates', async () => {
    const res = await request(app).put('/api/auth/me').send({ name: 'Mallory' });
    expect(res.status).toBe(401);
  });

  it('never lets a user modify another account', async () => {
    const a = await register({ email: 'a@example.com' });
    const b = await register({ email: 'b@example.com', name: 'Bob' });

    await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${a.body.token}`)
      .send({ name: 'Alice' });

    // B is untouched, and there is no id in the URL/body that could target A.
    const bDoc = await User.findOne({ email: 'b@example.com' });
    expect(bDoc.name).toBe('Bob');
    expect(b.body.user.name).toBe('Bob');
  });
});

describe('change password (PUT /api/auth/password)', () => {
  const NEW_PASSWORD = 'brand-new-secret-1';

  it('changes the password, hashes it, and swaps which password authenticates', async () => {
    const { body } = await register();
    const auth = { Authorization: `Bearer ${body.token}` };

    const res = await request(app)
      .put('/api/auth/password')
      .set(auth)
      .send({ currentPassword: BASE.password, newPassword: NEW_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.user.password).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain(NEW_PASSWORD);

    // Stored value is a bcrypt hash, never plaintext.
    const stored = await User.findOne({ email: BASE.email }).select('+password');
    expect(stored.password).not.toBe(NEW_PASSWORD);
    expect(stored.password.startsWith('$2')).toBe(true);

    // Old password no longer works; the new one does.
    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: BASE.email, password: BASE.password });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: BASE.email, password: NEW_PASSWORD });
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toBeTruthy();
  });

  it('rejects an incorrect current password and leaves the password unchanged', async () => {
    const { body } = await register();
    const auth = { Authorization: `Bearer ${body.token}` };

    const res = await request(app)
      .put('/api/auth/password')
      .set(auth)
      .send({ currentPassword: 'not-my-password', newPassword: NEW_PASSWORD });
    expect(res.status).toBe(400);
    // 400 (not 401) so the client does not sign the user out.

    const stillWorks = await request(app)
      .post('/api/auth/login')
      .send({ email: BASE.email, password: BASE.password });
    expect(stillWorks.status).toBe(200);
  });

  it('rejects a too-short new password and a reused password', async () => {
    const { body } = await register();
    const auth = { Authorization: `Bearer ${body.token}` };

    const short = await request(app)
      .put('/api/auth/password')
      .set(auth)
      .send({ currentPassword: BASE.password, newPassword: '123' });
    expect(short.status).toBe(400);

    const reused = await request(app)
      .put('/api/auth/password')
      .set(auth)
      .send({ currentPassword: BASE.password, newPassword: BASE.password });
    expect(reused.status).toBe(400);
  });

  it('rejects unauthenticated password changes', async () => {
    await register();
    const res = await request(app)
      .put('/api/auth/password')
      .send({ currentPassword: BASE.password, newPassword: NEW_PASSWORD });
    expect(res.status).toBe(401);
  });
});
