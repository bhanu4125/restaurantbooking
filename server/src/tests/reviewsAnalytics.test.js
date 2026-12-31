import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import Reservation from '../models/Reservation.js';
import Table from '../models/Table.js';
import User from '../models/User.js';
import { clearTestDb, connectTestDb, disconnectTestDb } from './helpers/testDb.js';

describe('Reviews & Admin Analytics Integration', () => {
  let guestUser;
  let guestToken;
  let adminToken;
  let completedReservation;

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    const table = await Table.create({
      tableNumber: 'T-09',
      capacity: 4,
      zone: 'Intimate Dining',
      x: 40,
      y: 40,
      shape: 'round',
    });

    const guestReg = await request(app).post('/api/auth/register').send({
      name: 'Clara Bellini',
      email: 'clara@ambra.test',
      password: 'Password123!',
    });
    guestToken = guestReg.body.token;
    guestUser = guestReg.body.data.user;

    completedReservation = await Reservation.create({
      confirmationCode: 'AMB-9001',
      userId: guestUser._id,
      guestName: guestUser.name,
      guestEmail: guestUser.email,
      partySize: 2,
      date: new Date(),
      timeSlot: '19:30',
      tableId: table._id,
      status: 'completed',
    });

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
    adminToken = adminLogin.body.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('creates a verified review for completed booking, blocks duplicates, and allows admin feature toggle', async () => {
    const createRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        reservationId: String(completedReservation._id),
        rating: 5,
        quote: 'An unforgettable evening with impeccable pacing and cellar pairings.',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.review.isVerified).toBe(true);
    const reviewId = createRes.body.data.review._id;

    const dupRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        reservationId: String(completedReservation._id),
        rating: 4,
        quote: 'Trying to review the same booking twice.',
      });
    expect(dupRes.status).toBe(409);

    const listRes = await request(app).get('/api/reviews');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.stats.averageRating).toBe(5);

    const modRes = await request(app)
      .patch(`/api/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isFeatured: true });
    expect(modRes.status).toBe(200);
    expect(modRes.body.data.review.isFeatured).toBe(true);
  });

  it('returns analytics series for admin and rejects non-admin access', async () => {
    const guestAttempt = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${guestToken}`);
    expect(guestAttempt.status).toBe(403);

    const res = await request(app)
      .get('/api/admin/analytics')
      .query({ days: 7 })
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    const data = res.body.data.analytics;
    expect(data.dailyCovers).toHaveLength(7);
    expect(Array.isArray(data.peakHours)).toBe(true);
    expect(Array.isArray(data.zoneOccupancy)).toBe(true);
    expect(data.summary.totalReservations).toBeGreaterThanOrEqual(1);
  });
});
