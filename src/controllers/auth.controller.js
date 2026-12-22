import { env } from '../config/env.js';
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../services/auth.service.js';

const ACCESS_TOKEN_COOKIE = 'access_token';

const getBaseCookieOptions = () => {
  const isProduction = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
  };
};

const getCookieOptions = () => ({
  ...getBaseCookieOptions(),
  maxAge: env.jwt.cookieMaxAgeMs,
});

export const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.validatedBody);
    res.cookie(ACCESS_TOKEN_COOKIE, token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.validatedBody);
    res.cookie(ACCESS_TOKEN_COOKIE, token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user,
      },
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
      message: 'Authenticated user fetched successfully',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => {
  res.clearCookie(ACCESS_TOKEN_COOKIE, getBaseCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};
