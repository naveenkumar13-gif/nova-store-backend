import { z } from 'zod';

export const productIdParamSchema = z.object({
  productId: z.coerce
    .number({ invalid_type_error: 'Product ID must be a valid number' })
    .int('Product ID must be an integer')
    .positive('Product ID must be a positive integer'),
});

export const orderIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'Order ID must be a valid number' })
    .int('Order ID must be an integer')
    .positive('Order ID must be a positive integer'),
});

export const addCartItemSchema = z.object({
  product_id: z
    .number({ required_error: 'product_id is required', invalid_type_error: 'product_id must be a number' })
    .int('product_id must be an integer')
    .positive('product_id must be a positive integer'),
  quantity: z
    .number({ invalid_type_error: 'quantity must be a number' })
    .int('quantity must be an integer')
    .min(1, 'quantity must be at least 1')
    .max(100, 'quantity cannot exceed 100')
    .default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z
    .number({ required_error: 'quantity is required', invalid_type_error: 'quantity must be a number' })
    .int('quantity must be an integer')
    .min(1, 'quantity must be at least 1')
    .max(100, 'quantity cannot exceed 100'),
});

export const validateCouponSchema = z.object({
  code: z
    .string({ required_error: 'Coupon code is required' })
    .trim()
    .min(1, 'Coupon code is required')
    .max(50, 'Coupon code must be at most 50 characters')
    .transform((val) => val.toUpperCase()),
});

export const createOrderSchema = z.object({
  coupon_code: z
    .string()
    .trim()
    .min(1, 'Coupon code cannot be empty')
    .max(50, 'Coupon code must be at most 50 characters')
    .transform((val) => val.toUpperCase())
    .optional(),
  payment_method: z
    .enum(['cod', 'card', 'upi', 'netbanking'])
    .default('cod'),
  shipping_address: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    phone: z.string().trim().min(5, 'Phone number is required').max(30),
    addressLine1: z.string().trim().min(3, 'Address line 1 is required').max(255),
    addressLine2: z.string().trim().max(255).optional(),
    city: z.string().trim().min(2, 'City is required').max(100),
    state: z.string().trim().min(2, 'State is required').max(100),
    postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
    country: z.string().trim().min(2).max(100).default('India'),
  }),
  notes: z.string().trim().max(1000).optional(),
});
