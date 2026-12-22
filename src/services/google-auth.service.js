import { OAuth2Client } from 'google-auth-library';
import { pool } from '../config/database.js';
import { createUserSession } from './auth.service.js';

const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

export const getGoogleClientId = () => process.env.GOOGLE_CLIENT_ID?.trim() || '';

export const signInWithGoogle = async (credential) => {
  const clientId = getGoogleClientId();
  if (!clientId) throw httpError(503, 'Google sign-in is not configured');
  if (typeof credential !== 'string' || credential.length > 10000) {
    throw httpError(400, 'A Google credential is required');
  }

  let payload;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw httpError(401, 'Invalid Google sign-in credential');
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw httpError(401, 'Google could not verify your identity');
  }

  const email = payload.email.trim().toLowerCase();
  const [existing] = await pool.query(
    'SELECT * FROM users WHERE google_id = ? LIMIT 1', [payload.sub]
  );
  if (existing.length) {
    if (!existing[0].is_active) throw httpError(403, 'Account is disabled');
    return createUserSession(existing[0]);
  }

  const [emailMatches] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (emailMatches.length) {
    throw httpError(409, 'An account with this email already exists. Sign in with your password.');
  }

  const name = (payload.name || email.split('@')[0]).slice(0, 120);
  const avatar = typeof payload.picture === 'string' ? payload.picture.slice(0, 500) : null;
  try {
    await pool.query(
      "INSERT INTO users (name, email, google_id, auth_provider, role, avatar_url) VALUES (?, ?, ?, 'google', 'customer', ?)",
      [name, email, payload.sub, avatar]
    );
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') throw error;
    // A concurrent sign-in may have created the same Google account.
  }
  const [rows] = await pool.query('SELECT * FROM users WHERE google_id = ? LIMIT 1', [payload.sub]);
  if (!rows.length) throw httpError(409, 'An account with this email already exists. Sign in with your password.');
  if (!rows[0].is_active) throw httpError(403, 'Account is disabled');
  return createUserSession(rows[0]);
};
