import { pool } from '../config/database.js';

const SORT_SQL_MAP = Object.freeze({
  newest: 'p.created_at DESC, p.id DESC',
  'price-asc': 'p.price ASC, p.id DESC',
  'price-desc': 'p.price DESC, p.id DESC',
  'rating-desc': 'p.rating_average DESC, p.rating_count DESC, p.id DESC',
  'name-asc': 'p.name ASC, p.id DESC',
});

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const toSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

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

const formatProductRow = (row) => ({
  id: row.id,
  category_id: row.category_id,
  brand: row.brand ?? null,
  name: row.name,
  slug: row.slug,
  sku: row.sku,
  description: row.description ?? null,
  price: Number(row.price),
  compare_at_price: row.compare_at_price !== null ? Number(row.compare_at_price) : null,
  stock: Number(row.stock),
  images: parseImages(row.images),
  is_featured: Boolean(row.is_featured),
  is_active: Boolean(row.is_active),
  rating_average: Number(row.rating_average),
  rating_count: Number(row.rating_count),
  created_at: row.created_at,
  updated_at: row.updated_at,
  ...(row.category_name
    ? {
        category: {
          id: row.category_id,
          name: row.category_name,
          slug: row.category_slug,
        },
      }
    : { category: null }),
});

export const listProducts = async ({
  search,
  category,
  brand,
  minPrice,
  maxPrice,
  minRating,
  sort = 'newest',
  page = 1,
  limit = 10,
}) => {
  const conditions = ['p.is_active = TRUE'];
  const params = [];

  if (search) {
    const likePattern = `%${search}%`;
    conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ? OR p.sku LIKE ?)');
    params.push(likePattern, likePattern, likePattern, likePattern);
  }

  if (category) {
    if (/^\d+$/.test(category)) {
      conditions.push('p.category_id = ?');
      params.push(Number(category));
    } else {
      conditions.push('c.slug = ?');
      params.push(category.toLowerCase());
    }
  }

  if (brand) {
    conditions.push('LOWER(p.brand) = LOWER(?)');
    params.push(brand);
  }

  if (minPrice !== undefined) {
    conditions.push('p.price >= ?');
    params.push(minPrice);
  }

  if (maxPrice !== undefined) {
    conditions.push('p.price <= ?');
    params.push(maxPrice);
  }

  if (minRating !== undefined) {
    conditions.push('p.rating_average >= ?');
    params.push(minRating);
  }

  const whereSql = conditions.join(' AND ');
  const orderBySql = SORT_SQL_MAP[sort] || SORT_SQL_MAP.newest;
  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE ${whereSql}`,
    params
  );

  const total = Number(countRows[0]?.total) || 0;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  const [rows] = await pool.query(
    `SELECT
       p.id,
       p.category_id,
       p.brand,
       p.name,
       p.slug,
       p.sku,
       p.description,
       p.price,
       p.compare_at_price,
       p.stock,
       p.images,
       p.is_featured,
       p.is_active,
       p.rating_average,
       p.rating_count,
       p.created_at,
       p.updated_at,
       c.name AS category_name,
       c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE ${whereSql}
     ORDER BY ${orderBySql}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return {
    products: rows.map(formatProductRow),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1 && totalPages > 0,
    },
  };
};

export const getProductById = async (id) => {
  const [rows] = await pool.query(
    `SELECT
       p.id,
       p.category_id,
       p.brand,
       p.name,
       p.slug,
       p.sku,
       p.description,
       p.price,
       p.compare_at_price,
       p.stock,
       p.images,
       p.is_featured,
       p.is_active,
       p.rating_average,
       p.rating_count,
       p.created_at,
       p.updated_at,
       c.name AS category_name,
       c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = ?
     LIMIT 1`,
    [id]
  );

  if (rows.length === 0) {
    throw createHttpError(404, 'Product not found');
  }

  const [reviewRows] = await pool.query(
    `SELECT
       r.id,
       r.product_id,
       r.user_id,
       u.name AS reviewer_name,
       r.rating,
       r.title,
       r.comment,
       r.is_verified_purchase,
       r.created_at,
       r.updated_at
     FROM reviews r
     INNER JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC`,
    [id]
  );

  const product = formatProductRow(rows[0]);
  return {
    ...product,
    reviews: reviewRows.map((review) => ({
      ...review,
      is_verified_purchase: Boolean(review.is_verified_purchase),
    })),
  };
};

const ensureCategoryExists = async (categoryId) => {
  if (categoryId === undefined || categoryId === null) {
    return;
  }
  const [rows] = await pool.query(
    'SELECT id FROM categories WHERE id = ? LIMIT 1',
    [categoryId]
  );
  if (rows.length === 0) {
    throw createHttpError(404, 'Category not found');
  }
};

export const createProduct = async (payload) => {
  const [existingSku] = await pool.query(
    'SELECT id FROM products WHERE sku = ? LIMIT 1',
    [payload.sku]
  );
  if (existingSku.length > 0) {
    throw createHttpError(409, 'A product with this SKU already exists');
  }

  await ensureCategoryExists(payload.category_id);

  const slug = payload.slug ? toSlug(payload.slug) : toSlug(payload.name);

  let insertResult;
  try {
    [insertResult] = await pool.query(
      `INSERT INTO products (
         category_id,
         brand,
         name,
         slug,
         sku,
         description,
         price,
         compare_at_price,
         stock,
         images,
         is_featured,
         is_active
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.category_id ?? null,
        payload.brand ?? null,
        payload.name,
        slug,
        payload.sku,
        payload.description ?? null,
        payload.price,
        payload.compare_at_price ?? null,
        payload.stock ?? 0,
        JSON.stringify(payload.images ?? []),
        payload.is_featured ?? false,
        payload.is_active ?? true,
      ]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'A product with this SKU or slug already exists');
    }
    throw error;
  }

  return getProductById(insertResult.insertId);
};

export const updateProduct = async (id, payload) => {
  const [existingRows] = await pool.query(
    'SELECT id FROM products WHERE id = ? LIMIT 1',
    [id]
  );
  if (existingRows.length === 0) {
    throw createHttpError(404, 'Product not found');
  }

  if (payload.sku !== undefined) {
    const [duplicateSku] = await pool.query(
      'SELECT id FROM products WHERE sku = ? AND id <> ? LIMIT 1',
      [payload.sku, id]
    );
    if (duplicateSku.length > 0) {
      throw createHttpError(409, 'A product with this SKU already exists');
    }
  }

  if (payload.category_id !== undefined) {
    await ensureCategoryExists(payload.category_id);
  }

  const updates = [];
  const params = [];

  const directFields = [
    'category_id',
    'brand',
    'name',
    'sku',
    'description',
    'price',
    'compare_at_price',
    'stock',
    'is_featured',
    'is_active',
  ];

  for (const field of directFields) {
    if (payload[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(payload[field]);
    }
  }

  if (payload.slug !== undefined) {
    updates.push('slug = ?');
    params.push(toSlug(payload.slug));
  }

  if (payload.images !== undefined) {
    updates.push('images = ?');
    params.push(JSON.stringify(payload.images));
  }

  params.push(id);

  try {
    await pool.query(
      `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
      params
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'A product with this SKU or slug already exists');
    }
    throw error;
  }

  return getProductById(id);
};

export const deleteProduct = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM products WHERE id = ?',
    [id]
  );

  if (result.affectedRows === 0) {
    throw createHttpError(404, 'Product not found');
  }

  return { id };
};
