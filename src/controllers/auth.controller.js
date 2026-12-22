import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.validatedBody);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user,
      accessToken: token,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.validatedBody);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user,
      accessToken: token,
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
  // Stateless Bearer JWTs are removed client-side.
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};
