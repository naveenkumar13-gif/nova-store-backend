import { pool } from '../config/database.js';

const createNotFoundError = (message) => {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
};

export const listCategories = async () => {
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.name,
       c.slug,
       c.description,
       c.image_url,
       c.parent_id,
       c.is_active,
       c.created_at,
       c.updated_at,
       COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
     WHERE c.is_active = TRUE
     GROUP BY c.id
     ORDER BY c.name ASC`
  );

  return rows.map((row) => ({
    ...row,
    is_active: Boolean(row.is_active),
    product_count: Number(row.product_count) || 0,
  }));
};

export const getCategoryById = async (id) => {
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.name,
       c.slug,
       c.description,
       c.image_url,
       c.parent_id,
       c.is_active,
       c.created_at,
       c.updated_at,
       COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
     WHERE c.id = ?
     GROUP BY c.id
     LIMIT 1`,
    [id]
  );

  if (rows.length === 0) {
    throw createNotFoundError('Category not found');
  }

  const category = rows[0];
  return {
    ...category,
    is_active: Boolean(category.is_active),
    product_count: Number(category.product_count) || 0,
  };
};
