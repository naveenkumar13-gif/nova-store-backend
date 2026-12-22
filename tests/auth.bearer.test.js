import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { pool } from '../src/config/database.js';
import { env } from '../src/config/env.js';

describe('Auth Bearer Token Flow', () => {
  let server;
  let baseUrl;
  let createdUserId;
  const testEmail = `bearer_test_${Date.now()}@example.com`;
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
        name: 'Bearer Test User',
        email: testEmail,
        password: testPassword,
      }),
    });

    assert.equal(registerRes.status, 201);
    assert.equal(registerRes.headers.get('set-cookie'), null);

    const registerBody = await registerRes.json();
    assert.ok(registerBody.accessToken);
    assert.equal(registerBody.user.password_hash, undefined);
    createdUserId = registerBody.user.id;
  });

  after(async () => {
    await pool.query('DELETE FROM users WHERE email = ?', [testEmail]).catch(() => {});
    await pool.end();
    await new Promise((resolve) => server.close(resolve));
  });

  it('POST /api/auth/login returns 200 with accessToken and no Set-Cookie header', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.headers.get('set-cookie'), null);

    const body = await loginRes.json();
    assert.equal(body.success, true);
    assert.equal(body.message, 'Login successful');
    assert.equal(typeof body.accessToken, 'string');
    assert.ok(body.accessToken.length > 0);
    assert.equal(body.user.email, testEmail);
    assert.equal(body.user.password_hash, undefined);
  });

  it('GET /api/auth/me succeeds with Authorization: Bearer <token>', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    const { accessToken } = await loginRes.json();

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    assert.equal(meRes.status, 200);
    const body = await meRes.json();
    assert.equal(body.success, true);
    assert.equal(body.user.email, testEmail);
    assert.equal(body.user.password_hash, undefined);
  });

  it('GET /api/auth/me returns 401 when Authorization header is missing', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('GET /api/auth/me returns 401 for malformed Authorization header', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: 'Basic not-a-bearer-token',
      },
    });
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('GET /api/auth/me returns 401 for an invalid JWT token', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: 'Bearer invalid.jwt.token',
      },
    });
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('GET /api/auth/me returns 401 for an expired JWT token', async () => {
    const expiredToken = jwt.sign(
      {
        sub: String(createdUserId),
        email: testEmail,
        role: 'customer',
      },
      env.jwt.secret,
      { expiresIn: -10 }
    );

    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${expiredToken}`,
      },
    });
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('POST /api/auth/logout returns 200 without Set-Cookie header', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('set-cookie'), null);
    const body = await res.json();
    assert.equal(body.success, true);
  });
});
