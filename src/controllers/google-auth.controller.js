import { env } from '../config/env.js';
import { getGoogleClientId, signInWithGoogle } from '../services/google-auth.service.js';

export const googleConfig = (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, data: { clientId: getGoogleClientId() } });
};

export const googleLogin = async (req, res, next) => {
  const origins = (process.env.GOOGLE_ALLOWED_ORIGINS || '')
    .split(',').map((value) => value.trim()).filter(Boolean);
  if (!req.is('application/json') || !origins.includes(req.get('origin'))) {
    return res.status(403).json({ success: false, message: 'Untrusted sign-in origin' });
  }
  try {
    const { user, token } = await signInWithGoogle(req.body?.credential);
    res.cookie('access_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.nodeEnv === 'production',
      maxAge: env.jwt.cookieMaxAgeMs,
      path: '/',
    });
    res.set('Cache-Control', 'no-store');
    return res.json({ success: true, message: 'Signed in with Google', data: { user } });
  } catch (error) {
    return next(error);
  }
};
