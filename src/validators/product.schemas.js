import { z } from 'zod';

const optionalNonNegativeNumber = z.preprocess(
  (val) => (val === '' || val === undefined || val === null ? undefined : Number(val)),
  z.number().min(0, 'Value must be 0 or greater').optional()
);

export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'ID must be a valid number' })
    .int('ID must be an integer')
    .positive('ID must be a positive integer'),
});

export const productQuerySchema = z
  .object({
    search: z.string().trim().max(150).optional(),
    category: z.string().trim().max(140).optional(),
    brand: z.string().trim().max(100).optional(),
    minPrice: optionalNonNegativeNumber,
    maxPrice: optionalNonNegativeNumber,
    minRating: z.preprocess(
      (val) => (val === '' || val === undefined || val === null ? undefined : Number(val)),
      z.number().min(0).max(5).optional()
    ),
    sort: z
      .enum(['newest', 'price-asc', 'price-desc', 'rating-desc', 'name-asc'])
      .default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: 'minPrice cannot be greater than maxPrice',
      path: ['minPrice'],
    }
  );

export const createProductSchema = z.object({
  category_id: z.number().int().positive().nullable().optional(),
  brand: z.string().trim().min(1).max(100).nullable().optional(),
  name: z
    .string({ required_error: 'Product name is required' })
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must be at most 200 characters'),
  slug: z.string().trim().min(2).max(220).optional(),
  sku: z
    .string({ required_error: 'SKU is required' })
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(100, 'SKU must be at most 100 characters'),
  description: z.string().trim().max(5000).nullable().optional(),
  price: z
    .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .positive('Price must be greater than 0'),
  compare_at_price: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0).default(0),
  images: z.array(z.string().trim().min(1)).default([]),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const updateProductSchema = z
  .object({
    category_id: z.number().int().positive().nullable().optional(),
    brand: z.string().trim().min(1).max(100).nullable().optional(),
    name: z.string().trim().min(2).max(200).optional(),
    slug: z.string().trim().min(2).max(220).optional(),
    sku: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    price: z.number().positive('Price must be greater than 0').optional(),
    compare_at_price: z.number().min(0).nullable().optional(),
    stock: z.number().int().min(0).optional(),
    images: z.array(z.string().trim().min(1)).optional(),
    is_featured: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const createValidationError = (issues) => {
  const error = new Error('Validation failed');
  error.statusCode = 400;
  error.details = issues.map((issue) => ({
    field: issue.path.join('.') || 'request',
    message: issue.message,
  }));
  return error;
};

export const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(createValidationError(result.error.issues));
  }
  req.validatedQuery = result.data;
  return next();
};

export const validateParams = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.params);
  if (!result.success) {
    return next(createValidationError(result.error.issues));
  }
  req.validatedParams = result.data;
  return next();
};
