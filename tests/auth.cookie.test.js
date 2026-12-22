import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { pool } from '../src/config/database.js';
import { env } from '../src/config/env.js';

describe('API Status Codes & Cookie-Only JWT Authentication', () => {
  let server;
  let baseUrl;
  let createdUserId;
  const testEmail = `status_audit_${Date.now()}@example.com`;
  const disabledEmail = `disabled_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    const registerRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Status Audit User',
        email: testEmail,
        password: testPassword,
      }),
    });

    assert.equal(registerRes.status, 201);
    const registerBody = await registerRes.json();
    assert.equal(registerBody.success, true);
    assert.equal(typeof registerBody.message, 'string');
    assert.equal(registerBody.accessToken, undefined);
    assert.equal(registerBody.data.user.email, testEmail);
    assert.equal(registerBody.data.user.password_hash, undefined);
    createdUserId = registerBody.data.user.id;
  });

  after(async () => {
    await pool
      .query('DELETE FROM users WHERE email IN (?, ?)', [testEmail, disabledEmail])
      .catch(() => {});
    await pool.end();
    await new Promise((resolve) => server.close(resolve));
  });

  it('200: GET /api/health and GET /api/health/database return consistent JSON', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.success, true);
    assert.equal(typeof healthBody.message, 'string');
    assert.equal(healthBody.data.status, 'ok');

    const dbRes = await fetch(`${baseUrl}/api/health/database`);
    assert.equal(dbRes.status, 200);
    const dbBody = await dbRes.json();
    assert.equal(dbBody.success, true);
    assert.equal(typeof dbBody.message, 'string');
    assert.equal(dbBody.data.database, 'connected');
  });

  it('200: POST /api/auth/login sets access_token cookie and returns { success, message, data }', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    assert.equal(loginRes.status, 200);

    const setCookieHeader = loginRes.headers.get('set-cookie');
    assert.ok(setCookieHeader, 'Expected Set-Cookie header to be present');
    assert.match(setCookieHeader, /^access_token=/);
    assert.match(setCookieHeader, /HttpOnly/i);
    assert.match(setCookieHeader, /Path=\//i);
    assert.match(setCookieHeader, /SameSite=Lax/i);

    const body = await loginRes.json();
    assert.equal(body.success, true);
    assert.equal(body.message, 'Login successful');
    assert.equal(body.accessToken, undefined);
    assert.equal(body.data.user.email, testEmail);
    assert.equal(body.data.user.password_hash, undefined);
  });

  it('200: GET /api/auth/me works using the access_token cookie', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    const cookiePair = loginRes.headers.get('set-cookie').split(';')[0];

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
      headers: { Cookie: cookiePair },
    });

    assert.equal(meRes.status, 200);
    const body = await meRes.json();
    assert.equal(body.success, true);
    assert.equal(typeof body.message, 'string');
    assert.equal(body.data.user.email, testEmail);
    assert.equal(body.data.user.password_hash, undefined);
  });

  it('400: returns validation errors for invalid input and 400 for malformed JSON', async () => {
    const validationRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
    });
    assert.equal(validationRes.status, 400);
    const validationBody = await validationRes.json();
    assert.equal(validationBody.success, false);
    assert.equal(typeof validationBody.message, 'string');
    assert.ok(Array.isArray(validationBody.errors) && validationBody.errors.length > 0);

    const malformedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email": "broken-json',
    });
    assert.equal(malformedRes.status, 400);
    const malformedBody = await malformedRes.json();
    assert.equal(malformedBody.success, false);
    assert.equal(typeof malformedBody.message, 'string');
  });

  it('401: returns 401 for invalid credentials, Bearer-only header, missing, invalid, and expired cookies', async () => {
    const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'WrongPassword!' }),
    });
    assert.equal(badLoginRes.status, 401);

    const token = jwt.sign(
      { sub: String(createdUserId), email: testEmail, role: 'customer' },
      env.jwt.secret,
      { expiresIn: '1h' }
    );
    const bearerRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(bearerRes.status, 401);

    const missingRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(missingRes.status, 401);

    const invalidRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: 'access_token=invalid.jwt.token' },
    });
    assert.equal(invalidRes.status, 401);

    const expiredToken = jwt.sign(
      { sub: String(createdUserId), email: testEmail, role: 'customer' },
      env.jwt.secret,
      { expiresIn: -10 }
    );
    const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `access_token=${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);
  });

  it('403: returns 403 when a disabled user attempts to log in', async () => {
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Disabled User',
        email: disabledEmail,
        password: testPassword,
      }),
    });
    await pool.query('UPDATE users SET is_active = FALSE WHERE email = ?', [disabledEmail]);

    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: disabledEmail, password: testPassword }),
    });
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(typeof body.message, 'string');
  });

  it('404: returns 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/non-existent-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(typeof body.message, 'string');
  });

  it('409: returns 409 for duplicate email registration', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate User',
        email: testEmail,
        password: testPassword,
      }),
    });
    assert.equal(res.status, 409);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(typeof body.message, 'string');
  });

  it('200: POST /api/auth/logout clears access_token with Path=/', async () => {
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
    });

    assert.equal(logoutRes.status, 200);
    const setCookieHeader = logoutRes.headers.get('set-cookie');
    assert.ok(setCookieHeader, 'Expected Set-Cookie header to clear access_token');
    assert.match(setCookieHeader, /^access_token=;/);
    assert.match(setCookieHeader, /Path=\//i);
    const body = await logoutRes.json();
    assert.equal(body.success, true);
    assert.equal(typeof body.message, 'string');
  });
});
