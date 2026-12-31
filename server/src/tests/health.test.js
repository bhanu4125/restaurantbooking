import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';

describe('API Health & Error Envelope', () => {
  it('returns 200 on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.service).toBe('ambra-api');
  });

  it('returns 404 ROUTE_NOT_FOUND for unknown API paths', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.status).toBe('fail');
    expect(res.body.code).toBe('ROUTE_NOT_FOUND');
  });
});
