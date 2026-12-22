import { env } from '../config/env.js';
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../services/auth.service.js';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'lax',
  maxAge: env.jwt.cookieMaxAgeMs,
  path: '/',
});

export const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.validatedBody);
    res.cookie(env.jwt.cookieName, token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.validatedBody);
    res.cookie(env.jwt.cookieName, token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => {
  res.clearCookie(env.jwt.cookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};
