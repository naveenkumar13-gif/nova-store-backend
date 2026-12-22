import { Router } from 'express';
import { env } from '../config/env.js';
import { checkDatabaseConnection } from '../config/database.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Health
 *   description: Service and database health checks
 */

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Basic liveness check for the API server
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service is healthy',
    data: {
      status: 'ok',
      service: 'nova-store-backend',
      environment: env.nodeEnv,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * @swagger
 * /api/health/database:
 *   get:
 *     summary: Verify MySQL connection pool connectivity
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Database connection is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       503:
 *         description: MySQL database is unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/database', async (_req, res) => {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      success: true,
      message: 'Database connection is healthy',
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message:
        env.nodeEnv === 'development'
          ? error.message || error.code || 'Database connection failed'
          : 'Database connection failed',
      data: {
        status: 'error',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
