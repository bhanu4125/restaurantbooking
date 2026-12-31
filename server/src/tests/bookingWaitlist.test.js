import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import Table from '../models/Table.js';
import User from '../models/User.js';
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  futureIsoDate,
} from './helpers/testDb.js';

describe('Booking Lifecycle & Waitlist Promotion', () => {
  let table;
  let guestToken;
  let hostToken;

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    table = await Table.create({
      tableNumber: 'T-05',
      capacity: 4,
      zone: 'Intimate Dining',
      x: 30,
      y: 30,
      shape: 'round',
    });

    const guestReg = await request(app).post('/api/auth/register').send({
      name: 'Aria Conti',
      email: 'aria@ambra.test',
      password: 'Password123!',
    });
    guestToken = guestReg.body.token;

    await User.create({
      name: 'Host User',
      email: 'host@ambra.test',
      password: 'Password123!',
      role: 'host',
    });
    const hostLogin = await request(app).post('/api/auth/login').send({
      email: 'host@ambra.test',
      password: 'Password123!',
    });
    hostToken = hostLogin.body.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('supports lookup, reschedule, and cancellation', async () => {
    const date = futureIsoDate(6);
    const created = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        tableId: String(table._id),
        date,
        timeSlot: '18:30',
        partySize: 2,
        guestName: 'Aria Conti',
        guestEmail: 'aria@ambra.test',
      });

    expect(created.status).toBe(201);
    const { reservation } = created.body.data;

    const lookup = await request(app)
      .get('/api/reservations/lookup')
      .query({ confirmationCode: reservation.confirmationCode, email: 'aria@ambra.test' });
    expect(lookup.status).toBe(200);
    expect(lookup.body.data.reservation._id).toBe(reservation._id);

    const rescheduled = await request(app)
      .patch(`/api/reservations/${reservation._id}`)
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ timeSlot: '20:00' });
    expect(rescheduled.status).toBe(200);
    expect(rescheduled.body.data.reservation.timeSlot).toBe('20:00');

    const cancelled = await request(app)
      .delete(`/api/reservations/${reservation._id}`)
      .set('Authorization', `Bearer ${guestToken}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.reservation.status).toBe('cancelled');
  });

  it('allows joining waitlist, checking position, and host promotion to table', async () => {
    const date = futureIsoDate(7);
    const joinRes = await request(app).post('/api/waitlist').send({
      guestName: 'Luca Moretti',
      guestEmail: 'luca@ambra.test',
      date,
      timeSlot: '19:30',
      partySize: 2,
      zone: 'Intimate Dining',
    });

    expect(joinRes.status).toBe(201);
    const entryId = joinRes.body.data.entry._id;

    const posRes = await request(app).get(`/api/waitlist/${entryId}/position`);
    expect(posRes.status).toBe(200);
    expect(posRes.body.data.position).toBe(1);

    const promoteRes = await request(app)
      .post(`/api/waitlist/${entryId}/promote`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ tableId: String(table._id) });

    expect(promoteRes.status).toBe(201);
    expect(promoteRes.body.data.reservation.confirmationCode).toMatch(/^AMB-/);
    expect(promoteRes.body.data.waitlistEntry.status).toBe('seated');
  });
});
