import { Router } from 'express';
import {
  getCartHandler,
  addCartItemHandler,
  updateCartItemHandler,
  removeCartItemHandler,
  clearCartHandler,
} from '../controllers/cart.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateBody } from '../validators/auth.schemas.js';
import { validateParams } from '../validators/product.schemas.js';
import {
  productIdParamSchema,
  addCartItemSchema,
  updateCartItemSchema,
} from '../validators/checkout.schemas.js';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Authenticated user shopping cart
 */

/**
 * @swagger
 * /api/cart:
 *   get:
 *     summary: Get the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Cart fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', getCartHandler);

/**
 * @swagger
 * /api/cart/items:
 *   post:
 *     summary: Add an item to the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id]
 *             properties:
 *               product_id:
 *                 type: integer
 *               quantity:
 *                 type: integer
 *                 default: 1
 *     responses:
 *       201:
 *         description: Item added to cart
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Product not found
 *       409:
 *         description: Insufficient product stock
 */
router.post('/items', validateBody(addCartItemSchema), addCartItemHandler);

/**
 * @swagger
 * /api/cart/items/{productId}:
 *   patch:
 *     summary: Update quantity for a cart item
 *     tags: [Cart]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Cart item updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Cart item or product not found
 *       409:
 *         description: Insufficient product stock
 */
router.patch(
  '/items/:productId',
  validateParams(productIdParamSchema),
  validateBody(updateCartItemSchema),
  updateCartItemHandler
);

/**
 * @swagger
 * /api/cart/items/{productId}:
 *   delete:
 *     summary: Remove a product from the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cart item removed
 *       400:
 *         description: Invalid product ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Cart item not found
 */
router.delete('/items/:productId', validateParams(productIdParamSchema), removeCartItemHandler);

/**
 * @swagger
 * /api/cart:
 *   delete:
 *     summary: Clear all items from the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared
 *       401:
 *         description: Authentication required
 */
router.delete('/', clearCartHandler);

export default router;
