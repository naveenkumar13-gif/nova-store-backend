import { Router } from 'express';
import { validateCouponHandler } from '../controllers/coupon.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateBody } from '../validators/auth.schemas.js';
import { validateCouponSchema } from '../validators/checkout.schemas.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Coupons
 *   description: Coupon validation against cart subtotal
 */

/**
 * @swagger
 * /api/coupons/validate:
 *   post:
 *     summary: Validate a coupon code against the authenticated user's cart
 *     tags: [Coupons]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: NOVA10
 *     responses:
 *       200:
 *         description: Coupon is valid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Empty cart, inactive/expired coupon, or minimum order not met
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Coupon not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Coupon usage limit reached
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/validate', authenticate, validateBody(validateCouponSchema), validateCouponHandler);

export default router;
