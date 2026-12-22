import { pool } from '../config/database.js';
import { getCart } from './cart.service.js';

const round2 = (value) => Math.round(Number(value) * 100) / 100;

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Validates a coupon code against a server-computed subtotal.
 */
export const validateCouponForSubtotal = async (code, subtotal, db = pool, lockForUpdate = false) => {
  const lockSql = lockForUpdate ? ' FOR UPDATE' : '';
  const [rows] = await db.query(
    `SELECT
       id,
       code,
       description,
       discount_type,
       discount_value,
       min_order_amount,
       max_discount_amount,
       usage_limit,
       used_count,
       starts_at,
       expires_at,
       is_active
     FROM coupons
     WHERE code = ?
     LIMIT 1${lockSql}`,
    [code]
  );

  if (rows.length === 0) {
    throw createHttpError(404, 'Coupon not found');
  }

  const coupon = rows[0];
  if (!coupon.is_active) {
    throw createHttpError(400, 'Coupon is inactive');
  }

  const now = new Date();
  if (coupon.starts_at && now < new Date(coupon.starts_at)) {
    throw createHttpError(400, 'Coupon is not active yet');
  }
  if (coupon.expires_at && now > new Date(coupon.expires_at)) {
    throw createHttpError(400, 'Coupon has expired');
  }

  if (coupon.usage_limit !== null && Number(coupon.used_count) >= Number(coupon.usage_limit)) {
    throw createHttpError(409, 'Coupon usage limit reached');
  }

  const minOrderAmount = Number(coupon.min_order_amount) || 0;
  if (subtotal < minOrderAmount) {
    throw createHttpError(400, `Minimum order amount of ${minOrderAmount} is required for this coupon`);
  }

  const discountValue = Number(coupon.discount_value);
  let discountAmount =
    coupon.discount_type === 'percentage'
      ? round2((subtotal * discountValue) / 100)
      : round2(discountValue);

  if (coupon.max_discount_amount !== null) {
    discountAmount = Math.min(discountAmount, Number(coupon.max_discount_amount));
  }

  discountAmount = round2(Math.min(discountAmount, subtotal));

  return {
    coupon: {
      id: coupon.id,
      code: coupon.code,
      description: coupon.description ?? null,
      discount_type: coupon.discount_type,
      discount_value: discountValue,
      min_order_amount: minOrderAmount,
      max_discount_amount:
        coupon.max_discount_amount !== null ? Number(coupon.max_discount_amount) : null,
    },
    discountAmount,
  };
};

export const validateCartCoupon = async (userId, code) => {
  const cart = await getCart(userId);
  if (cart.items.length === 0) {
    throw createHttpError(400, 'Cart is empty');
  }

  const { coupon, discountAmount } = await validateCouponForSubtotal(
    code,
    cart.summary.subtotal
  );

  return {
    coupon,
    subtotal: cart.summary.subtotal,
    discount_amount: discountAmount,
  };
};
