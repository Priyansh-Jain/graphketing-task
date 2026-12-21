import request from 'supertest';
import { app } from '../src/app.js';
import { User } from '../src/models/User.js';
import { createAdmin, createUser } from './helpers/factories.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

const CREDENTIALS = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'Password123' };

const register = (body = CREDENTIALS) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);
const refresh = (cookie) => request(app).post('/api/auth/refresh').set('Cookie', cookie);

/** The full `Set-Cookie` header of the refresh token, including its attributes. */
const setCookieHeaderOf = (response) =>
  response.headers['set-cookie'].find((cookie) => cookie.startsWith('refreshToken='));

/** Just the `refreshToken=<value>` pair, which is what a browser sends back. */
const refreshCookieOf = (response) => setCookieHeaderOf(response).split(';')[0];

describe('Registration and login', () => {
  it('creates an account and never returns the password or token hashes', async () => {
    const response = await register();

    expect(response.status).toBe(201);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(response.body.data.user).toMatchObject({ email: 'ada@example.com', role: 'customer' });
    expect(response.body.data.user).not.toHaveProperty('passwordHash');
    expect(response.body.data.user).not.toHaveProperty('refreshTokenHash');
  });

  it('stores the password hashed with bcrypt', async () => {
    await register();

    const user = await User.findOne({ email: 'ada@example.com' }).select('+passwordHash');
    expect(user.passwordHash).toMatch(/^\$2[aby]\$12\$/); // bcrypt, cost 12
  });

  it('puts the refresh token in an httpOnly, SameSite=Strict cookie', async () => {
    const response = await register();

    const cookie = setCookieHeaderOf(response);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/auth/);
  });

  it('answers validation errors in the standard error shape', async () => {
    const response = await register({ name: 'A', email: 'not-an-email', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: 'Validation failed',
      errors: expect.arrayContaining([{ field: 'email', message: 'Enter a valid email address' }]),
    });
  });

  it('rejects a second account with the same email', async () => {
    await register();

    const response = await register();

    expect(response.status).toBe(409);
  });

  it('rejects a wrong password without revealing whether the email exists', async () => {
    await register();

    const wrongPassword = await login({ email: CREDENTIALS.email, password: 'WrongPassword1' });
    const unknownEmail = await login({ email: 'nobody@example.com', password: 'WrongPassword1' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });
});

describe('Refresh token rotation', () => {
  it('issues a new access token and a new refresh token', async () => {
    const firstCookie = refreshCookieOf(await register());

    const response = await refresh(firstCookie);

    expect(response.status).toBe(200);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(refreshCookieOf(response)).not.toBe(firstCookie);
  });

  it('accepts each refresh token only once, and revokes the session if one is reused', async () => {
    const firstCookie = refreshCookieOf(await register());
    const secondCookie = refreshCookieOf(await refresh(firstCookie));

    const reuseOfFirst = await refresh(firstCookie);
    const useOfSecond = await refresh(secondCookie);

    expect(reuseOfFirst.status).toBe(401);
    // Reuse is treated as a stolen token: the newest token stops working as well.
    expect(useOfSecond.status).toBe(401);
  });

  it('stops working after logout', async () => {
    const cookie = refreshCookieOf(await register());
    await request(app).post('/api/auth/logout').set('Cookie', cookie);

    const response = await refresh(cookie);

    expect(response.status).toBe(401);
  });
});

describe('Access control', () => {
  it('requires a token for protected routes', async () => {
    const response = await request(app).get('/api/users/me');

    expect(response.status).toBe(401);
  });

  it('keeps customers out of admin routes', async () => {
    const customer = await createUser();

    const response = await request(app).get('/api/admin/users').set(customer.auth);

    expect(response.status).toBe(403);
  });

  it('lets admins in', async () => {
    const admin = await createAdmin();

    const response = await request(app).get('/api/admin/users').set(admin.auth);

    expect(response.status).toBe(200);
  });

  it('locks a deactivated account out immediately, even with a valid access token', async () => {
    const [admin, customer] = await Promise.all([createAdmin(), createUser()]);

    await request(app)
      .patch(`/api/admin/users/${customer.user.id}/status`)
      .set(admin.auth)
      .send({ isActive: false });
    const response = await request(app).get('/api/users/me').set(customer.auth);

    expect(response.status).toBe(401);
  });

  it('does not let admins deactivate their own account, however the id is written', async () => {
    const admin = await createAdmin();

    const response = await request(app)
      .patch(`/api/admin/users/${admin.user.id.toUpperCase()}/status`)
      .set(admin.auth)
      .send({ isActive: false });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/your own account/);
  });
});
