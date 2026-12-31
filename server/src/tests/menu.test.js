import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import { clearTestDb, connectTestDb, disconnectTestDb } from './helpers/testDb.js';

describe('Menu Filtering, Search & Admin CRUD Permissions', () => {
  let guestToken;
  let adminToken;

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    await MenuItem.insertMany([
      {
        name: 'Truffle Tagliolini',
        description: 'Hand-rolled pasta with black truffle.',
        price: 48,
        category: 'Mains',
        dietaryTags: ['Vegetarian'],
        isSignature: true,
      },
      {
        name: 'Seared Sea Bass',
        description: 'Chilean sea bass with charred broccolini.',
        price: 64,
        category: 'Mains',
        dietaryTags: ['Gluten-Free'],
        isSignature: false,
      },
      {
        name: 'Golden Soufflé',
        description: 'Warm vanilla-bean soufflé.',
        price: 23,
        category: 'Desserts',
        dietaryTags: ['Vegetarian'],
        isSignature: true,
      },
    ]);

    const guestReg = await request(app).post('/api/auth/register').send({
      name: 'Guest Diner',
      email: 'guest@ambra.test',
      password: 'Password123!',
    });
    guestToken = guestReg.body.token;

    await User.create({
      name: 'Admin Chef',
      email: 'admin@ambra.test',
      password: 'Password123!',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@ambra.test',
      password: 'Password123!',
    });
    adminToken = adminLogin.body.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('filters menu items by category, signature flag, and search query', async () => {
    const sigRes = await request(app).get('/api/menu').query({ signature: 'true' });
    expect(sigRes.status).toBe(200);
    expect(sigRes.body.data.items).toHaveLength(2);

    const dessertRes = await request(app).get('/api/menu').query({ category: 'Desserts' });
    expect(dessertRes.status).toBe(200);
    expect(dessertRes.body.data.items[0].name).toBe('Golden Soufflé');

    const searchRes = await request(app).get('/api/menu').query({ search: 'truffle' });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.items).toHaveLength(1);
    expect(searchRes.body.data.items[0].name).toBe('Truffle Tagliolini');
  });

  it('restricts menu CRUD to admins and allows admin create/update/delete', async () => {
    const payload = {
      name: 'Saffron Risotto',
      description: 'Carnaroli rice with saffron and bone marrow.',
      price: 44,
      category: 'Mains',
    };

    const guestCreate = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${guestToken}`)
      .send(payload);
    expect(guestCreate.status).toBe(403);

    const adminCreate = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(adminCreate.status).toBe(201);
    const createdId = adminCreate.body.data.item._id;

    const adminPatch = await request(app)
      .patch(`/api/menu/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isSignature: true, price: 46 });
    expect(adminPatch.status).toBe(200);
    expect(adminPatch.body.data.item.price).toBe(46);
    expect(adminPatch.body.data.item.isSignature).toBe(true);

    const adminDelete = await request(app)
      .delete(`/api/menu/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.status).toBe(200);
  });
});
