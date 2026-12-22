import { Router } from 'express';
import { env } from '../config/env.js';
import { checkDatabaseConnection } from '../config/database.js';

const router = Router();

/**
 * GET /api/health
 * Basic liveness check for the API server.
 */
router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'nova-store-backend',
    environment: env.nodeEnv,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /api/health/database
 * Verifies MySQL connection pool connectivity.
 */
router.get('/database', async (_req, res) => {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'error',
      database: 'disconnected',
      message:
        env.nodeEnv === 'development'
          ? error.message || error.code || 'Database connection failed'
          : 'Database connection failed',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
