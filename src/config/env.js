import dotenv from 'dotenv';

dotenv.config();

const parseCorsOrigin = (origin) => {
  if (!origin || origin === '*') {
    return '*';
  }
  const origins = origin.split(',').map((item) => item.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
};

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production');
}

export const env = Object.freeze({
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),
  db: Object.freeze({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME || 'nova_store',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  }),
  jwt: Object.freeze({
    secret: process.env.JWT_SECRET || 'dev-insecure-jwt-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    cookieName: process.env.JWT_COOKIE_NAME || 'nova_access_token',
    cookieMaxAgeMs: Number(process.env.JWT_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
  }),
});
