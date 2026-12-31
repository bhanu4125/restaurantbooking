import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import Table from '../models/Table.js';
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  futureIsoDate,
} from './helpers/testDb.js';

describe('Reservation Availability & Double-Booking Guard', () => {
  let tableTwoTop;
  let tableFourTop;

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    tableTwoTop = await Table.create({
      tableNumber: 'T-01',
      capacity: 2,
      zone: 'Intimate Dining',
      x: 20,
      y: 20,
      shape: 'round',
    });
    tableFourTop = await Table.create({
      tableNumber: 'T-02',
      capacity: 4,
      zone: 'Curated Wine Cellar',
      x: 50,
      y: 50,
      shape: 'square',
    });
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('calculates 09:00-23:00 availability filtered by partySize and zone', async () => {
    const date = futureIsoDate(3);

    const allRes = await request(app)
      .get('/api/availability')
      .query({ date, partySize: 2 });

    expect(allRes.status).toBe(200);
    const { availability } = allRes.body.data;
    expect(availability.slots.length).toBeGreaterThanOrEqual(29);
    expect(availability.slots[0].timeSlot).toBe('09:00');
    expect(availability.slots[availability.slots.length - 1].timeSlot).toBe('23:00');
    expect(availability.totalCandidateTables).toBe(2);

    const cellarRes = await request(app)
      .get('/api/availability')
      .query({ date, partySize: 4, zone: 'Curated Wine Cellar' });

    expect(cellarRes.status).toBe(200);
    expect(cellarRes.body.data.availability.totalCandidateTables).toBe(1);
    expect(cellarRes.body.data.availability.slots[0].availableTables[0]._id).toBe(
      String(tableFourTop._id),
    );
  });

  it('prevents concurrent double-booking of the same table and slot', async () => {
    const date = futureIsoDate(4);
    const payloadA = {
      tableId: String(tableTwoTop._id),
      date,
      timeSlot: '19:30',
      partySize: 2,
      guestName: 'Guest Alpha',
      guestEmail: 'alpha@ambra.test',
    };
    const payloadB = {
      ...payloadA,
      guestName: 'Guest Beta',
      guestEmail: 'beta@ambra.test',
    };

    const [resA, resB] = await Promise.all([
      request(app).post('/api/reservations').send(payloadA),
      request(app).post('/api/reservations').send(payloadB),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    // Availability for 19:30 now drops from 2 tables to 1
    const slotRes = await request(app)
      .get('/api/availability')
      .query({ date, partySize: 2, timeSlot: '19:30' });
    expect(slotRes.body.data.availability.slots[0].availableTableCount).toBe(1);
  });

  it('rejects partySize exceeding table capacity', async () => {
    const res = await request(app).post('/api/reservations').send({
      tableId: String(tableTwoTop._id),
      date: futureIsoDate(5),
      timeSlot: '20:00',
      partySize: 4,
      guestName: 'Too Large',
      guestEmail: 'large@ambra.test',
    });

    expect(res.status).toBe(422);
  });
});
