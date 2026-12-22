import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const createUnauthorizedError = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

/**
 * Verifies the JWT access token from req.cookies.access_token only.
 */
export const authenticate = (req, _res, next) => {
  const token = req.cookies?.access_token;
  if (!token || typeof token !== 'string') {
    return next(createUnauthorizedError('Authentication required'));
  }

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
