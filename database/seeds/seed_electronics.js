import { pool } from '../../src/config/database.js';

const CATEGORIES = [
  {
    name: 'Mobiles',
    slug: 'smartphones',
    description: 'Flagship handsets, 5G devices, and everyday mobile tech.',
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Ultrabooks, developer workstations, and portable power.',
  },
  {
    name: 'Tablets',
    slug: 'tablets',
    description: 'Slim displays for reading, sketching, and on-the-go productivity.',
  },
  {
    name: 'Audio',
    slug: 'audio',
    description: 'Wireless headphones, earbuds, and studio sound gear.',
  },
  {
    name: 'Wearables',
    slug: 'wearables',
    description: 'Smartwatches, fitness trackers, and connected bands.',
  },
  {
    name: 'Accessories',
    slug: 'mobile-accessories',
    description: 'Chargers, cables, adapters, and essential peripherals.',
  },
];

const PRODUCTS = [
  {
    categorySlug: 'smartphones',
    brand: 'Apple',
    name: 'iPhone 15 Pro (128GB)',
    slug: 'iphone-15-pro-128gb',
    sku: 'APL-IP15P-128',
    description: 'Titanium design, A17 Pro chip, and pro-grade 48MP camera system.',
    price: 79900.0,
    compare_at_price: 89900.0,
    stock: 25,
    images: ['/assets/products/iphone-15.jpg'],
    is_featured: true,
    rating_average: 4.85,
    rating_count: 142,
  },
  {
    categorySlug: 'smartphones',
    brand: 'Realme',
    name: 'Realme GT 6 5G (256GB)',
    slug: 'realme-gt-6-5g-256gb',
    sku: 'RLM-GT6-256',
    description: 'Snapdragon 8s Gen 3 performance with 120W SuperVOOC fast charging.',
    price: 40999.0,
    compare_at_price: 45999.0,
    stock: 40,
    images: ['/assets/products/realme-gt-6.jpg'],
    is_featured: true,
    rating_average: 4.5,
    rating_count: 86,
  },
  {
    categorySlug: 'smartphones',
    brand: 'Xiaomi',
    name: 'Xiaomi 14 Leica Edition',
    slug: 'xiaomi-14-leica-edition',
    sku: 'XIA-14L-512',
    description: 'Leica Summilux optical lens with compact 1.5K LTPO AMOLED display.',
    price: 69999.0,
    compare_at_price: 74999.0,
    stock: 18,
    images: ['/assets/products/xiaomi-14.jpg'],
    is_featured: false,
    rating_average: 4.65,
    rating_count: 64,
  },
  {
    categorySlug: 'laptops',
    brand: 'Apple',
    name: 'MacBook Air 13 M3 (16GB / 256GB)',
    slug: 'macbook-air-13-m3',
    sku: 'APL-MBA13-M3',
    description: 'Featherlight aluminum ultrabook powered by the Apple M3 chip.',
    price: 99900.0,
    compare_at_price: 114900.0,
    stock: 15,
    images: ['/assets/products/macbook-air.jpg'],
    is_featured: true,
    rating_average: 4.9,
    rating_count: 210,
  },
  {
    categorySlug: 'audio',
    brand: 'Sony',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    slug: 'sony-wh-1000xm5-headphones',
    sku: 'SNY-XM5-BLK',
    description: 'Industry-leading active noise cancellation and 30-hour battery life.',
    price: 29990.0,
    compare_at_price: 34990.0,
    stock: 35,
    images: ['/assets/products/sony-headphones.jpg'],
    is_featured: true,
    rating_average: 4.8,
    rating_count: 315,
  },
  {
    categorySlug: 'audio',
    brand: 'NovaTech',
    name: 'Home Tech Smart Speaker',
    slug: 'home-tech-smart-speaker',
    sku: 'NVT-SPK-01',
    description: '360-degree room-filling spatial audio with built-in voice assistant.',
    price: 8999.0,
    compare_at_price: 10999.0,
    stock: 50,
    images: ['/assets/products/home-tech-speaker.jpg'],
    is_featured: false,
    rating_average: 4.35,
    rating_count: 48,
  },
  {
    categorySlug: 'wearables',
    brand: 'NovaTech',
    name: 'Nova Smartwatch Pro AMOLED',
    slug: 'nova-smartwatch-pro-amoled',
    sku: 'NVT-SWP-02',
    description: 'AMOLED always-on display, GPS tracking, and 10-day battery endurance.',
    price: 12999.0,
    compare_at_price: 15999.0,
    stock: 42,
    images: ['/assets/products/smartwatch-pro.jpg'],
    is_featured: true,
    rating_average: 4.45,
    rating_count: 93,
  },
  {
    categorySlug: 'mobile-accessories',
    brand: 'Anker',
    name: 'Essential USB-C 65W GaN Accessories Kit',
    slug: 'essential-usbc-65w-accessories-kit',
    sku: 'ANK-KIT-65W',
    description: 'Compact 65W GaN charger with braided USB-C cable and travel organizer.',
    price: 5499.0,
    compare_at_price: 6999.0,
    stock: 75,
    images: ['/assets/products/accessories-kit.jpg'],
    is_featured: false,
    rating_average: 4.6,
    rating_count: 127,
  },
];

async function ensureBrandColumn() {
  const [cols] = await pool.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'products'
       AND COLUMN_NAME = 'brand'`
  );

  if (cols.length === 0) {
    await pool.query(
      'ALTER TABLE products ADD COLUMN brand VARCHAR(100) NULL AFTER category_id, ADD INDEX idx_products_brand (brand)'
    );
    console.log('Added brand column to products table.');
  }
}

async function seedElectronics() {
  await ensureBrandColumn();

  const categoryIdBySlug = new Map();

  for (const cat of CATEGORIES) {
    await pool.query(
      `INSERT INTO categories (name, slug, description, is_active)
       VALUES (?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         description = VALUES(description),
         is_active = TRUE`,
      [cat.name, cat.slug, cat.description]
    );

    const [rows] = await pool.query(
      'SELECT id FROM categories WHERE slug = ? LIMIT 1',
      [cat.slug]
    );
    categoryIdBySlug.set(cat.slug, rows[0].id);
  }

  for (const product of PRODUCTS) {
    const categoryId = categoryIdBySlug.get(product.categorySlug) ?? null;

    await pool.query(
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
         is_active,
         rating_average,
         rating_count
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?)
       ON DUPLICATE KEY UPDATE
         category_id = VALUES(category_id),
         brand = VALUES(brand),
         name = VALUES(name),
         slug = VALUES(slug),
         description = VALUES(description),
         price = VALUES(price),
         compare_at_price = VALUES(compare_at_price),
         stock = VALUES(stock),
         images = VALUES(images),
         is_featured = VALUES(is_featured),
         is_active = TRUE,
         rating_average = VALUES(rating_average),
         rating_count = VALUES(rating_count)`,
      [
        categoryId,
        product.brand,
        product.name,
        product.slug,
        product.sku,
        product.description,
        product.price,
        product.compare_at_price,
        product.stock,
        JSON.stringify(product.images),
        product.is_featured,
        product.rating_average,
        product.rating_count,
      ]
    );
  }

  console.log(`Seeded ${CATEGORIES.length} categories and ${PRODUCTS.length} electronics products.`);
}

seedElectronics()
  .catch((error) => {
    console.error('Failed to seed electronics catalog:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
