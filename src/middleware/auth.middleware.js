import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const createUnauthorizedError = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

/**
 * Verifies the JWT access token from the Authorization: Bearer <token> header.
 */
export const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') {
    return next(createUnauthorizedError('Authentication required'));
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return next(createUnauthorizedError('Invalid authorization header format'));
  }

  const token = parts[1];

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    const userId = Number(payload.sub);
    if (!Number.isFinite(userId) || userId <= 0) {
      return next(createUnauthorizedError('Invalid or expired authentication token'));
    }

    req.user = {
      id: userId,
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch {
    return next(createUnauthorizedError('Invalid or expired authentication token'));
  }
};
