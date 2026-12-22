import { pool } from '../config/database.js';

const round2 = (value) => Math.round(Number(value) * 100) / 100;

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const parseImages = (rawImages) => {
  if (Array.isArray(rawImages)) {
    return rawImages;
  }
  if (typeof rawImages === 'string') {
    try {
      const parsed = JSON.parse(rawImages);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const getCart = async (userId) => {
  const [rows] = await pool.query(
    `SELECT
       ci.id,
       ci.product_id,
       ci.quantity,
       ci.created_at,
       ci.updated_at,
       p.name,
       p.slug,
       p.sku,
       p.brand,
       p.price,
       p.compare_at_price,
       p.stock,
       p.images,
       p.is_active
     FROM cart_items ci
     INNER JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?
     ORDER BY ci.created_at DESC`,
    [userId]
  );

  let subtotal = 0;
  let totalQuantity = 0;

  const items = rows.map((row) => {
    const unitPrice = Number(row.price);
    const quantity = Number(row.quantity);
    const lineTotal = round2(unitPrice * quantity);
    subtotal = round2(subtotal + lineTotal);
    totalQuantity += quantity;

    return {
      id: row.id,
      product_id: row.product_id,
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      brand: row.brand ?? null,
      unit_price: unitPrice,
      compare_at_price: row.compare_at_price !== null ? Number(row.compare_at_price) : null,
      quantity,
      line_total: lineTotal,
      stock: Number(row.stock),
      images: parseImages(row.images),
      is_active: Boolean(row.is_active),
    };
  });

  return {
    items,
    summary: {
      itemCount: items.length,
      totalQuantity,
      subtotal,
    },
  };
};

export const addCartItem = async (userId, { product_id: productId, quantity }) => {
  const [productRows] = await pool.query(
    'SELECT id, stock, is_active FROM products WHERE id = ? LIMIT 1',
    [productId]
  );

  const product = productRows[0];
  if (!product || !product.is_active) {
    throw createHttpError(404, 'Product not found');
  }

  const [existingRows] = await pool.query(
    'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? LIMIT 1',
    [userId, productId]
  );

  const currentQty = existingRows.length > 0 ? Number(existingRows[0].quantity) : 0;
  const nextQty = currentQty + quantity;

  if (Number(product.stock) < nextQty) {
    throw createHttpError(409, 'Insufficient product stock');
  }

  await pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = ?`,
    [userId, productId, nextQty, nextQty]
  );

  return getCart(userId);
};

export const updateCartItem = async (userId, productId, quantity) => {
  const [existingRows] = await pool.query(
    'SELECT id FROM cart_items WHERE user_id = ? AND product_id = ? LIMIT 1',
    [userId, productId]
  );

  if (existingRows.length === 0) {
    throw createHttpError(404, 'Cart item not found');
  }

  const [productRows] = await pool.query(
    'SELECT id, stock, is_active FROM products WHERE id = ? LIMIT 1',
    [productId]
  );

  const product = productRows[0];
  if (!product || !product.is_active) {
    throw createHttpError(404, 'Product not found');
  }

  if (Number(product.stock) < quantity) {
    throw createHttpError(409, 'Insufficient product stock');
  }

  await pool.query(
    'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
    [quantity, userId, productId]
  );

  return getCart(userId);
};

export const removeCartItem = async (userId, productId) => {
  const [result] = await pool.query(
    'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
    [userId, productId]
  );

  if (result.affectedRows === 0) {
    throw createHttpError(404, 'Cart item not found');
  }

  return getCart(userId);
};

export const clearCart = async (userId) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
  return getCart(userId);
};
