import { pool } from '../config/database.js';
import { validateCouponForSubtotal } from './coupon.service.js';

const TAX_RATE = 0.18;
const FREE_SHIPPING_THRESHOLD = 10000;
const FLAT_SHIPPING_FEE = 199;

const round2 = (value) => Math.round(Number(value) * 100) / 100;

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const parseJsonField = (rawValue) => {
  if (rawValue && typeof rawValue === 'object') {
    return rawValue;
  }
  if (typeof rawValue === 'string') {
    try {
      return JSON.parse(rawValue);
    } catch {
      return null;
    }
  }
  return null;
};

const formatOrderRow = (row) => ({
  id: row.id,
  order_number: row.order_number,
  user_id: row.user_id,
  coupon_id: row.coupon_id,
  status: row.status,
  payment_status: row.payment_status,
  payment_method: row.payment_method,
  subtotal: Number(row.subtotal),
  discount_amount: Number(row.discount_amount),
  shipping_amount: Number(row.shipping_amount),
  tax_amount: Number(row.tax_amount),
  total_amount: Number(row.total_amount),
  shipping_address: parseJsonField(row.shipping_address),
  notes: row.notes ?? null,
  ...(row.item_count !== undefined ? { item_count: Number(row.item_count) } : {}),
  created_at: row.created_at,
  updated_at: row.updated_at,
});

export const listUserOrders = async (userId) => {
  const [rows] = await pool.query(
    `SELECT
       o.id,
       o.order_number,
       o.user_id,
       o.coupon_id,
       o.status,
       o.payment_status,
       o.payment_method,
       o.subtotal,
       o.discount_amount,
       o.shipping_amount,
       o.tax_amount,
       o.total_amount,
       o.shipping_address,
       o.notes,
       o.created_at,
       o.updated_at,
       (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC, o.id DESC`,
    [userId]
  );

  return rows.map(formatOrderRow);
};

export const getOrderById = async (userId, orderId) => {
  const [orderRows] = await pool.query(
    `SELECT
       id,
       order_number,
       user_id,
       coupon_id,
       status,
       payment_status,
       payment_method,
       subtotal,
       discount_amount,
       shipping_amount,
       tax_amount,
       total_amount,
       shipping_address,
       notes,
       created_at,
       updated_at
     FROM orders
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [orderId, userId]
  );

  if (orderRows.length === 0) {
    throw createHttpError(404, 'Order not found');
  }

  const [itemRows] = await pool.query(
    `SELECT
       id,
       order_id,
       product_id,
       product_name,
       product_sku,
       unit_price,
       quantity,
       line_total,
       created_at,
       updated_at
     FROM order_items
     WHERE order_id = ?
     ORDER BY id ASC`,
    [orderId]
  );

  return {
    ...formatOrderRow(orderRows[0]),
    items: itemRows.map((item) => ({
      id: item.id,
      order_id: item.order_id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_sku: item.product_sku,
      unit_price: Number(item.unit_price),
      quantity: Number(item.quantity),
      line_total: Number(item.line_total),
      created_at: item.created_at,
      updated_at: item.updated_at,
    })),
  };
};

export const createOrder = async (
  userId,
  { coupon_code: couponCode, payment_method: paymentMethod, shipping_address: shippingAddress, notes }
) => {
  const connection = await pool.getConnection();
  let orderId;

  try {
    await connection.beginTransaction();

    const [cartRows] = await connection.query(
      `SELECT
         ci.product_id,
         ci.quantity,
         p.name,
         p.sku,
         p.price,
         p.stock,
         p.is_active
       FROM cart_items ci
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?
       FOR UPDATE`,
      [userId]
    );

    if (cartRows.length === 0) {
      throw createHttpError(400, 'Cannot place order with an empty cart');
    }

    let subtotal = 0;
    const preparedItems = cartRows.map((row) => {
      if (!row.is_active) {
        throw createHttpError(400, `Product "${row.name}" is no longer available`);
      }

      const quantity = Number(row.quantity);
      const stock = Number(row.stock);
      if (stock < quantity) {
        throw createHttpError(409, `Insufficient stock for "${row.name}"`);
      }

      const unitPrice = Number(row.price);
      const lineTotal = round2(unitPrice * quantity);
      subtotal = round2(subtotal + lineTotal);

      return {
        product_id: row.product_id,
        product_name: row.name,
        product_sku: row.sku,
        unit_price: unitPrice,
        quantity,
        line_total: lineTotal,
      };
    });

    let couponId = null;
    let discountAmount = 0;

    if (couponCode) {
      const couponResult = await validateCouponForSubtotal(
        couponCode,
        subtotal,
        connection,
        true
      );
      couponId = couponResult.coupon.id;
      discountAmount = couponResult.discountAmount;

      await connection.query(
        'UPDATE coupons SET used_count = used_count + 1 WHERE id = ?',
        [couponId]
      );
    }

    const taxableAmount = round2(Math.max(0, subtotal - discountAmount));
    const taxAmount = round2(taxableAmount * TAX_RATE);
    const shippingAmount = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const totalAmount = round2(taxableAmount + taxAmount + shippingAmount);
    const orderNumber = `NOVA-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const [orderResult] = await connection.query(
      `INSERT INTO orders (
         order_number,
         user_id,
         coupon_id,
         status,
         payment_status,
         payment_method,
         subtotal,
         discount_amount,
         shipping_amount,
         tax_amount,
         total_amount,
         shipping_address,
         notes
       ) VALUES (?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        userId,
        couponId,
        paymentMethod,
        subtotal,
        discountAmount,
        shippingAmount,
        taxAmount,
        totalAmount,
        JSON.stringify(shippingAddress),
        notes ?? null,
      ]
    );

    orderId = orderResult.insertId;

    for (const item of preparedItems) {
      await connection.query(
        `INSERT INTO order_items (
           order_id,
           product_id,
           product_name,
           product_sku,
           unit_price,
           quantity,
           line_total
         ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.product_sku,
          item.unit_price,
          item.quantity,
          item.line_total,
        ]
      );

      const [stockResult] = await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.product_id, item.quantity]
      );

      if (stockResult.affectedRows === 0) {
        throw createHttpError(409, `Insufficient stock for "${item.product_name}"`);
      }
    }

    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getOrderById(userId, orderId);
};
