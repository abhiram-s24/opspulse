process.env.JWT_SECRET = 'test_secret_for_jest_only_0123456789abcdef';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const register = async (email) => {
  const res = await request(app).post('/api/auth/register').send({ name: 'U', email, password: 'password123' });
  return res.body.token;
};

describe('services', () => {
  test('creates a service', async () => {
    const token = await register('a@example.com');
    const res = await request(app).post('/api/services').set('Authorization', `Bearer ${token}`)
      .send({ name: 'Ex', url: 'https://example.com' });
    expect(res.status).toBe(201);
    expect(res.body.data.intervalMin).toBe(5);
  });

  test('rejects an SSRF url with 400', async () => {
    const token = await register('a@example.com');
    const res = await request(app).post('/api/services').set('Authorization', `Bearer ${token}`)
      .send({ name: 'Bad', url: 'http://169.254.169.254' });
    expect(res.status).toBe(400);
  });

  test('requires authentication', async () => {
    const res = await request(app).get('/api/services');
    expect(res.status).toBe(401);
  });

  test("another user cannot access someone else's service (404)", async () => {
    const t1 = await register('a@example.com');
    const t2 = await register('b@example.com');
    const created = await request(app).post('/api/services').set('Authorization', `Bearer ${t1}`)
      .send({ name: 'Ex', url: 'https://example.com' });
    const res = await request(app).get(`/api/services/${created.body.data._id}`).set('Authorization', `Bearer ${t2}`);
    expect(res.status).toBe(404);
    const list = await request(app).get('/api/services').set('Authorization', `Bearer ${t2}`);
    expect(list.body.count).toBe(0);
  });
});