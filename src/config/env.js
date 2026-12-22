import dotenv from 'dotenv';

dotenv.config();

const parseCorsOrigin = (origin) => {
  if (!origin || origin === '*') {
    return '*';
  }
  const origins = origin.split(',').map((item) => item.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
};

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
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
});
