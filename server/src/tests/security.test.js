import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';
import { sanitizeValue } from '../middleware/sanitize.js';

describe('Security & NoSQL Injection Sanitization', () => {
  it('strips MongoDB $ operators and dotted keys recursively', () => {
    const payload = {
      email: 'guest@ambra.test',
      password: { $ne: '' },
      'nested.field': 'evil',
      items: [{ $gt: 0, name: 'ok' }],
    };

    sanitizeValue(payload);

    expect(payload.email).toBe('guest@ambra.test');
    expect(payload.password).toEqual({});
    expect(payload['nested.field']).toBeUndefined();
    expect(payload.items[0]).toEqual({ name: 'ok' });
  });

  it('rejects NoSQL operator payloads on login with 400 validation error', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: null }, password: 'Password123!' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
