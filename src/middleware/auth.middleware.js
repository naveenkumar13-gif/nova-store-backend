import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const createUnauthorizedError = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

/**
 * Verifies the JWT access token from the HTTP-only cookie or Authorization Bearer header.
 */
export const authenticate = (req, _res, next) => {
  const cookieToken = req.cookies?.[env.jwt.cookieName];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const token = cookieToken || bearerToken;
  if (!token) {
    return next(createUnauthorizedError('Authentication required'));
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch {
    return next(createUnauthorizedError('Invalid or expired authentication token'));
  }
};
