import { Router } from 'express';
import {
  createOrderHandler,
  listOrdersHandler,
  getOrderHandler,
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateBody } from '../validators/auth.schemas.js';
import { validateParams } from '../validators/product.schemas.js';
import {
  orderIdParamSchema,
  createOrderSchema,
} from '../validators/checkout.schemas.js';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Checkout and customer order history
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Place an order from the authenticated user's cart
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [shipping_address]
 *             properties:
 *               coupon_code:
 *                 type: string
 *               payment_method:
 *                 type: string
 *                 enum: [cod, card, upi, netbanking]
 *               shipping_address:
 *                 type: object
 *                 required: [fullName, phone, addressLine1, city, state, postalCode]
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Validation error, empty cart, or invalid coupon
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Coupon not found
 *       409:
 *         description: Insufficient stock or coupon usage limit reached
 */
router.post('/', validateBody(createOrderSchema), createOrderHandler);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: List the authenticated user's orders
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Orders fetched successfully with item_count, item_names, and product_image preview
 *       401:
 *         description: Authentication required
 */
router.get('/', listOrdersHandler);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get a specific order belonging to the authenticated user
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order fetched successfully including order_items with product_image
 *       400:
 *         description: Invalid order ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Order not found
 */
router.get('/:id', validateParams(orderIdParamSchema), getOrderHandler);

export default router;
