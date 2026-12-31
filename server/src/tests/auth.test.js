import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import User from '../models/User.js';
import { clearTestDb, connectTestDb, disconnectTestDb } from './helpers/testDb.js';

describe('Auth & RBAC Integration', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('registers a guest user (forcing guest role) and rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Elena Rossi',
      email: 'elena@ambra.test',
      password: 'Password123!',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('guest');
    expect(res.body.data.user.password).toBeUndefined();

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Elena Clone',
      email: 'elena@ambra.test',
      password: 'Password123!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('EMAIL_IN_USE');
  });

  it('logs in, fetches /me, updates profile, and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Marcus Chen',
      email: 'marcus@ambra.test',
      password: 'Password123!',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'marcus@ambra.test',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const login = await request(app).post('/api/auth/login').send({
      email: 'marcus@ambra.test',
      password: 'Password123!',
    });
    expect(login.status).toBe(200);
    const { token } = login.body;

    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('marcus@ambra.test');

    const patch = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Marcus C.', dietaryPreferences: ['Gluten-Free'] });
    expect(patch.status).toBe(200);
    expect(patch.body.data.user.name).toBe('Marcus C.');
  });

  it('enforces RBAC on admin routes', async () => {
    const guestReg = await request(app).post('/api/auth/register').send({
      name: 'Guest User',
      email: 'guest@ambra.test',
      password: 'Password123!',
    });
    const guestToken = guestReg.body.token;

    const forbidden = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${guestToken}`);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.code).toBe('FORBIDDEN');

    await User.create({
      name: 'Admin User',
      email: 'admin@ambra.test',
      password: 'Password123!',
      role: 'admin',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@ambra.test',
      password: 'Password123!',
    });
    const adminRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(adminRes.status).toBe(200);
  });
});
