import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  auth_provider: user.auth_provider,
  phone: user.phone ?? null,
  avatar_url: user.avatar_url ?? null,
  is_active: Boolean(user.is_active),
  created_at: user.created_at,
  updated_at: user.updated_at,
});

const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      role: user.role,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

export const registerUser = async ({ name, email, password, phone }) => {
  const [existingRows] = await pool.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (existingRows.length > 0) {
    throw createHttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  let insertResult;
  try {
    [insertResult] = await pool.query(
      `INSERT INTO users (name, email, password_hash, auth_provider, role, phone)
       VALUES (?, ?, ?, 'local', 'customer', ?)`,
      [name, email, passwordHash, phone ?? null]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'An account with this email already exists');
    }
    throw error;
  }

  const [rows] = await pool.query(
    `SELECT id, name, email, role, auth_provider, phone, avatar_url, is_active, created_at, updated_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [insertResult.insertId]
  );

  const user = sanitizeUser(rows[0]);
  const token = signAccessToken(user);

  return { user, token };
};

export const loginUser = async ({ email, password }) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, password_hash, role, auth_provider, phone, avatar_url, is_active, created_at, updated_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  const userRecord = rows[0];
  if (!userRecord || !userRecord.password_hash) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const isPasswordValid = await argon2.verify(userRecord.password_hash, password);
  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid email or password');
  }

  if (!userRecord.is_active) {
    throw createHttpError(403, 'Account is disabled');
  }

  const user = sanitizeUser(userRecord);
  const token = signAccessToken(user);

  return { user, token };
};

export const getCurrentUser = async (userId) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, role, auth_provider, phone, avatar_url, is_active, created_at, updated_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  const userRecord = rows[0];
  if (!userRecord || !userRecord.is_active) {
    throw createHttpError(401, 'Authentication required');
  }

  return sanitizeUser(userRecord);
};

export const createUserSession = (record) => {
  const user = sanitizeUser(record);
  return { user, token: signAccessToken(user) };
};
