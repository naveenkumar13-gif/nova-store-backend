import { pool } from '../../src/config/database.js';

const COUPONS = [
  {
    code: 'SAVE500',
    description: 'Flat ₹500 off on orders above ₹2,000',
    discount_type: 'fixed',
    discount_value: 500.0,
    min_order_amount: 2000.0,
    max_discount_amount: null,
    usage_limit: null,
    is_active: true,
  },
  {
    code: 'NOVA10',
    description: '10% off your entire order',
    discount_type: 'percentage',
    discount_value: 10.0,
    min_order_amount: 0.0,
    max_discount_amount: null,
    usage_limit: null,
    is_active: true,
  },
  {
    code: 'NOVA5000',
    description: 'Flat ₹5,000 off on orders above ₹20,000',
    discount_type: 'fixed',
    discount_value: 5000.0,
    min_order_amount: 20000.0,
    max_discount_amount: null,
    usage_limit: null,
    is_active: true,
  },
];

async function seedCoupons() {
  try {
    for (const coupon of COUPONS) {
      await pool.query(
        `INSERT INTO coupons (
          code,
          description,
          discount_type,
          discount_value,
          min_order_amount,
          max_discount_amount,
          usage_limit,
          is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          description = VALUES(description),
          discount_type = VALUES(discount_type),
          discount_value = VALUES(discount_value),
          min_order_amount = VALUES(min_order_amount),
          max_discount_amount = VALUES(max_discount_amount),
          usage_limit = VALUES(usage_limit),
          is_active = VALUES(is_active)`,
        [
          coupon.code,
          coupon.description,
          coupon.discount_type,
          coupon.discount_value,
          coupon.min_order_amount,
          coupon.max_discount_amount,
          coupon.usage_limit,
          coupon.is_active,
        ]
      );
    }

    console.log(`Seeded ${COUPONS.length} coupons: ${COUPONS.map((c) => c.code).join(', ')}`);
  } finally {
    await pool.end();
  }
}

seedCoupons().catch((error) => {
  console.error('Failed to seed coupons:', error);
  process.exit(1);
});
