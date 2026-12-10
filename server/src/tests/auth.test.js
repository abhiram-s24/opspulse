process.env.JWT_SECRET = 'test_secret_for_jest_only_0123456789abcdef';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const user = { name: 'Test', email: 'test@example.com', password: 'password123' };

describe('auth', () => {
  test('registers a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  test('rejects a short password with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...user, password: '123' });
    expect(res.status).toBe(400);
  });

  test('rejects a wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrongpass1' });
    expect(res.status).toBe(401);
  });

  test('blocks a protected route without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});