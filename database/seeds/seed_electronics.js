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
  // ================= MOBILES (5) =================
  {
    categorySlug: 'smartphones',
    brand: 'Apple',
    name: 'iPhone 15 Pro (128GB)',
    slug: 'iphone-15-pro-128gb',
    sku: 'APL-IP15P-128',
    description:
      'Titanium design, A17 Pro chip, and pro-grade 48MP camera system. 1-year Apple warranty, free express shipping, 7-day replacement policy, MOQ: 1.',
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
    description:
      'Snapdragon 8s Gen 3 performance with 120W SuperVOOC fast charging. 1-year manufacturer warranty, free standard delivery, 10-day return policy, MOQ: 1.',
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
    description:
      'Leica Summilux optical lens with compact 1.5K LTPO AMOLED display. 1-year Xiaomi warranty, free express shipping, 7-day return policy, MOQ: 1.',
    price: 69999.0,
    compare_at_price: 74999.0,
    stock: 18,
    images: ['/assets/products/xiaomi-14.jpg'],
    is_featured: false,
    rating_average: 4.65,
    rating_count: 64,
  },
  {
    categorySlug: 'smartphones',
    brand: 'Samsung',
    name: 'Samsung Galaxy S24 Ultra 5G',
    slug: 'samsung-galaxy-s24-ultra-5g',
    sku: 'SMS-S24U-256',
    description:
      'Galaxy AI, 200MP quad telephoto camera, and built-in S Pen in titanium frame. 1-year Samsung warranty, free insured delivery, 7-day replacement, MOQ: 1.',
    price: 94999.0,
    compare_at_price: 109999.0,
    stock: 14,
    images: ['/assets/products/samsung-s24-ultra.jpg'],
    is_featured: true,
    rating_average: 4.8,
    rating_count: 198,
  },
  {
    categorySlug: 'smartphones',
    brand: 'OnePlus',
    name: 'OnePlus 12R 5G (16GB / 256GB)',
    slug: 'oneplus-12r-5g-256gb',
    sku: 'ONP-12R-256',
    description:
      '120Hz ProXDR AMOLED display, 5500mAh battery, and 100W SUPERVOOC charging. 1-year OnePlus warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 39999.0,
    compare_at_price: 44999.0,
    stock: 32,
    images: ['/assets/products/oneplus-12r.jpg'],
    is_featured: false,
    rating_average: 4.55,
    rating_count: 112,
  },

  // ================= LAPTOPS (5) =================
  {
    categorySlug: 'laptops',
    brand: 'Apple',
    name: 'MacBook Air 13 M3 (16GB / 256GB)',
    slug: 'macbook-air-13-m3',
    sku: 'APL-MBA13-M3',
    description:
      'Featherlight aluminum ultrabook powered by the Apple M3 chip. 1-year Apple warranty, free express shipping, 7-day replacement policy, MOQ: 1.',
    price: 99900.0,
    compare_at_price: 114900.0,
    stock: 15,
    images: ['/assets/products/macbook-air.jpg'],
    is_featured: true,
    rating_average: 4.9,
    rating_count: 210,
  },
  {
    categorySlug: 'laptops',
    brand: 'Dell',
    name: 'Dell XPS 13 OLED (Core Ultra 7)',
    slug: 'dell-xps-13-oled-ultra-7',
    sku: 'DEL-XPS13-U7',
    description:
      'CNC-machined aluminum chassis with 3K InfinityEdge OLED touch display. 1-year Dell Onsite warranty, free insured delivery, 7-day return policy, MOQ: 1.',
    price: 96990.0,
    compare_at_price: 109990.0,
    stock: 11,
    images: ['/assets/products/dell-xps-13.jpg'],
    is_featured: false,
    rating_average: 4.7,
    rating_count: 74,
  },
  {
    categorySlug: 'laptops',
    brand: 'ASUS',
    name: 'ASUS Zenbook 14 OLED (16GB / 512GB)',
    slug: 'asus-zenbook-14-oled-512gb',
    sku: 'ASU-ZB14-512',
    description:
      '1.2kg ultra-thin Lumina OLED laptop with 75Wh all-day battery. 1-year ASUS global warranty, free shipping, 10-day replacement policy, MOQ: 1.',
    price: 78990.0,
    compare_at_price: 89990.0,
    stock: 22,
    images: ['/assets/products/asus-zenbook-14.jpg'],
    is_featured: false,
    rating_average: 4.6,
    rating_count: 91,
  },
  {
    categorySlug: 'laptops',
    brand: 'Lenovo',
    name: 'Lenovo IdeaPad Slim 5 (16GB / 512GB)',
    slug: 'lenovo-ideapad-slim-5-512gb',
    sku: 'LNV-IPS5-512',
    description:
      '14-inch WUXGA IPS anti-glare display with Dolby Audio and rapid charge. 1-year Lenovo warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 58990.0,
    compare_at_price: 67990.0,
    stock: 28,
    images: ['/assets/products/lenovo-ideapad-slim-5.jpg'],
    is_featured: false,
    rating_average: 4.4,
    rating_count: 58,
  },
  {
    categorySlug: 'laptops',
    brand: 'HP',
    name: 'HP Pavilion Aero 13 (Ryzen 7 / 16GB)',
    slug: 'hp-pavilion-aero-13-ryzen7',
    sku: 'HP-AERO13-R7',
    description:
      'Sub-1kg magnesium-aluminum laptop with 100% sRGB display and Wi-Fi 6E. 1-year HP warranty, free express shipping, 7-day replacement policy, MOQ: 1.',
    price: 68990.0,
    compare_at_price: 76990.0,
    stock: 19,
    images: ['/assets/products/hp-pavilion-aero-13.jpg'],
    is_featured: false,
    rating_average: 4.5,
    rating_count: 67,
  },

  // ================= TABLETS (5) =================
  {
    categorySlug: 'tablets',
    brand: 'Apple',
    name: 'Apple iPad Air 11 M2 (128GB Wi-Fi)',
    slug: 'apple-ipad-air-11-m2-128gb',
    sku: 'APL-IPA11-M2',
    description:
      'Liquid Retina display, Apple M2 chip, and Apple Pencil Pro support. 1-year Apple warranty, free express shipping, 7-day replacement policy, MOQ: 1.',
    price: 59900.0,
    compare_at_price: 64900.0,
    stock: 24,
    images: ['/assets/products/ipad-air-m2.jpg'],
    is_featured: true,
    rating_average: 4.85,
    rating_count: 134,
  },
  {
    categorySlug: 'tablets',
    brand: 'Samsung',
    name: 'Samsung Galaxy Tab S9 FE (128GB)',
    slug: 'samsung-galaxy-tab-s9-fe-128gb',
    sku: 'SMS-TABS9FE-128',
    description:
      'IP68 water-resistant tablet with 90Hz display and S Pen included in the box. 1-year Samsung warranty, free delivery, 10-day return policy, MOQ: 1.',
    price: 34999.0,
    compare_at_price: 41999.0,
    stock: 30,
    images: ['/assets/products/samsung-tab-s9-fe.jpg'],
    is_featured: false,
    rating_average: 4.55,
    rating_count: 89,
  },
  {
    categorySlug: 'tablets',
    brand: 'Xiaomi',
    name: 'Xiaomi Pad 6 (8GB / 256GB)',
    slug: 'xiaomi-pad-6-256gb',
    sku: 'XIA-PAD6-256',
    description:
      '144Hz 2.8K WQHD+ display, Snapdragon 870, and quad Dolby Atmos speakers. 1-year Xiaomi warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 26999.0,
    compare_at_price: 31999.0,
    stock: 36,
    images: ['/assets/products/xiaomi-pad-6.jpg'],
    is_featured: false,
    rating_average: 4.6,
    rating_count: 145,
  },
  {
    categorySlug: 'tablets',
    brand: 'OnePlus',
    name: 'OnePlus Pad 2 (12GB / 256GB)',
    slug: 'oneplus-pad-2-256gb',
    sku: 'ONP-PAD2-256',
    description:
      '12.1-inch 3K ReadFit display powered by Snapdragon 8 Gen 3 with 67W fast charge. 1-year OnePlus warranty, free shipping, 7-day replacement, MOQ: 1.',
    price: 39999.0,
    compare_at_price: 44999.0,
    stock: 20,
    images: ['/assets/products/oneplus-pad-2.jpg'],
    is_featured: false,
    rating_average: 4.65,
    rating_count: 52,
  },
  {
    categorySlug: 'tablets',
    brand: 'Lenovo',
    name: 'Lenovo Tab P12 Matte Display (256GB)',
    slug: 'lenovo-tab-p12-matte-256gb',
    sku: 'LNV-TABP12-256',
    description:
      '12.7-inch 3K anti-glare reading display with JBL quad speakers and pen support. 1-year Lenovo warranty, free delivery, 10-day return policy, MOQ: 1.',
    price: 29990.0,
    compare_at_price: 35990.0,
    stock: 27,
    images: ['/assets/products/lenovo-tab-p12.webp'],
    is_featured: false,
    rating_average: 4.35,
    rating_count: 41,
  },

  // ================= AUDIO (5) =================
  {
    categorySlug: 'audio',
    brand: 'Sony',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    slug: 'sony-wh-1000xm5-headphones',
    sku: 'SNY-XM5-BLK',
    description:
      'Industry-leading active noise cancellation and 30-hour battery life. 1-year Sony warranty, free express shipping, 7-day replacement policy, MOQ: 1.',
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
    description:
      '360-degree room-filling spatial audio with built-in voice assistant. 1-year NovaTech warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 8999.0,
    compare_at_price: 10999.0,
    stock: 50,
    images: ['/assets/products/home-tech-speaker.jpg'],
    is_featured: false,
    rating_average: 4.35,
    rating_count: 48,
  },
  {
    categorySlug: 'audio',
    brand: 'Apple',
    name: 'Apple AirPods Pro (2nd Gen USB-C)',
    slug: 'apple-airpods-pro-2-usbc',
    sku: 'APL-APP2-USBC',
    description:
      'H2 chip with Adaptive Audio, 2x Active Noise Cancellation, and MagSafe USB-C case. 1-year Apple warranty, free express shipping, 7-day replacement, MOQ: 1.',
    price: 21900.0,
    compare_at_price: 24900.0,
    stock: 44,
    images: ['/assets/products/airpods-pro-2.jpg'],
    is_featured: true,
    rating_average: 4.85,
    rating_count: 268,
  },
  {
    categorySlug: 'audio',
    brand: 'Bose',
    name: 'Bose QuietComfort Ultra Headphones',
    slug: 'bose-quietcomfort-ultra-headphones',
    sku: 'BSE-QCU-SLV',
    description:
      'Immersive spatial audio and world-class noise cancellation with plush ear cushions. 1-year Bose warranty, free delivery, 7-day return policy, MOQ: 1.',
    price: 32900.0,
    compare_at_price: 35900.0,
    stock: 16,
    images: ['/assets/products/bose-qc-ultra.jpg'],
    is_featured: false,
    rating_average: 4.75,
    rating_count: 94,
  },
  {
    categorySlug: 'audio',
    brand: 'JBL',
    name: 'JBL Flip 6 Waterproof Bluetooth Speaker',
    slug: 'jbl-flip-6-bluetooth-speaker',
    sku: 'JBL-FLP6-BLU',
    description:
      'IP67 waterproof & dustproof portable speaker with 12-hour playtime and PartyBoost. 1-year JBL warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 9999.0,
    compare_at_price: 13999.0,
    stock: 60,
    images: ['/assets/products/jbl-flip-6.jpg'],
    is_featured: false,
    rating_average: 4.5,
    rating_count: 176,
  },

  // ================= WEARABLES (5) =================
  {
    categorySlug: 'wearables',
    brand: 'NovaTech',
    name: 'Nova Smartwatch Pro AMOLED',
    slug: 'nova-smartwatch-pro-amoled',
    sku: 'NVT-SWP-02',
    description:
      'AMOLED always-on display, GPS tracking, and 10-day battery endurance. 1-year NovaTech warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 12999.0,
    compare_at_price: 15999.0,
    stock: 42,
    images: ['/assets/products/smartwatch-pro.jpg'],
    is_featured: true,
    rating_average: 4.45,
    rating_count: 93,
  },
  {
    categorySlug: 'wearables',
    brand: 'Apple',
    name: 'Apple Watch Series 9 GPS (45mm)',
    slug: 'apple-watch-series-9-45mm',
    sku: 'APL-AWS9-45',
    description:
      'S9 SiP, Double Tap gesture, ECG & blood oxygen sensors, and 2000-nit Retina display. 1-year Apple warranty, free express shipping, 7-day replacement, MOQ: 1.',
    price: 41900.0,
    compare_at_price: 44900.0,
    stock: 21,
    images: ['/assets/products/apple-watch-s9.webp'],
    is_featured: false,
    rating_average: 4.85,
    rating_count: 158,
  },
  {
    categorySlug: 'wearables',
    brand: 'Samsung',
    name: 'Samsung Galaxy Watch 6 (44mm Bluetooth)',
    slug: 'samsung-galaxy-watch-6-44mm',
    sku: 'SMS-GW6-44',
    description:
      'Sapphire crystal glass, body composition analysis, and advanced sleep coaching. 1-year Samsung warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 24999.0,
    compare_at_price: 32999.0,
    stock: 29,
    images: ['/assets/products/samsung-galaxy-watch-6.webp'],
    is_featured: false,
    rating_average: 4.6,
    rating_count: 109,
  },
  {
    categorySlug: 'wearables',
    brand: 'Garmin',
    name: 'Garmin Venu 3 AMOLED Fitness Watch',
    slug: 'garmin-venu-3-amoled-watch',
    sku: 'GRM-VENU3-BLK',
    description:
      '14-day battery life, Body Battery energy monitoring, and built-in multi-band GPS. 1-year Garmin warranty, free insured delivery, 7-day return policy, MOQ: 1.',
    price: 44990.0,
    compare_at_price: 50990.0,
    stock: 12,
    images: ['/assets/products/garmin-venu-3.webp'],
    is_featured: false,
    rating_average: 4.7,
    rating_count: 46,
  },
  {
    categorySlug: 'wearables',
    brand: 'Amazfit',
    name: 'Amazfit GTR 4 Dual-Band GPS Watch',
    slug: 'amazfit-gtr-4-gps-watch',
    sku: 'AMZ-GTR4-GRY',
    description:
      '150+ sports modes, Bluetooth calling, and 14-day battery in a classic alloy frame. 1-year Amazfit warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 15999.0,
    compare_at_price: 19999.0,
    stock: 38,
    images: ['/assets/products/amazfit-gtr-4.webp'],
    is_featured: false,
    rating_average: 4.4,
    rating_count: 82,
  },

  // ================= ACCESSORIES (5) =================
  {
    categorySlug: 'mobile-accessories',
    brand: 'Anker',
    name: 'Essential USB-C 65W GaN Accessories Kit',
    slug: 'essential-usbc-65w-accessories-kit',
    sku: 'ANK-KIT-65W',
    description:
      'Compact 65W GaN charger with braided USB-C cable and travel organizer. 18-month Anker warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 5499.0,
    compare_at_price: 6999.0,
    stock: 75,
    images: ['/assets/products/accessories-kit.jpg'],
    is_featured: false,
    rating_average: 4.6,
    rating_count: 127,
  },
  {
    categorySlug: 'mobile-accessories',
    brand: 'Belkin',
    name: 'Belkin BoostCharge Pro 3-in-1 MagSafe Stand',
    slug: 'belkin-boostcharge-pro-3in1-magsafe',
    sku: 'BLK-MAG31-WHT',
    description:
      '15W Qi2 / MagSafe wireless charging stand for iPhone, Apple Watch, and AirPods. 2-year Belkin warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 11999.0,
    compare_at_price: 13999.0,
    stock: 26,
    images: ['/assets/products/belkin-magsafe-stand.webp'],
    is_featured: false,
    rating_average: 4.75,
    rating_count: 68,
  },
  {
    categorySlug: 'mobile-accessories',
    brand: 'Anker',
    name: 'Anker Prime 20000mAh 200W Power Bank',
    slug: 'anker-prime-20000mah-200w-powerbank',
    sku: 'ANK-PRM-20K',
    description:
      'Dual 100W USB-C PD ports with smart digital display for laptops and phones. 18-month Anker warranty, free delivery, 10-day return policy, MOQ: 1.',
    price: 9499.0,
    compare_at_price: 11499.0,
    stock: 34,
    images: ['/assets/products/anker-powerbank-20k.webp'],
    is_featured: false,
    rating_average: 4.8,
    rating_count: 114,
  },
  {
    categorySlug: 'mobile-accessories',
    brand: 'UGREEN',
    name: 'UGREEN Revodok 10-in-1 USB-C Hub',
    slug: 'ugreen-revodok-10in1-usbc-hub',
    sku: 'UGR-HUB-10IN1',
    description:
      'Dual 4K HDMI, Gigabit Ethernet, 100W PD pass-through, and SD/TF card reader. 1-year UGREEN warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 5999.0,
    compare_at_price: 7499.0,
    stock: 52,
    images: ['/assets/products/ugreen-usbc-hub.webp'],
    is_featured: false,
    rating_average: 4.5,
    rating_count: 79,
  },
  {
    categorySlug: 'mobile-accessories',
    brand: 'Spigen',
    name: 'Spigen Tough Armor MagFit Bundle',
    slug: 'spigen-tough-armor-magfit-bundle',
    sku: 'SPG-MAG-BNDL',
    description:
      'MagSafe-compatible protective case with tempered glass screen guard and kickstand. 1-year Spigen warranty, free shipping, 10-day return policy, MOQ: 1.',
    price: 5199.0,
    compare_at_price: 6499.0,
    stock: 64,
    images: ['/assets/products/spigen-magfit-bundle.webp'],
    is_featured: false,
    rating_average: 4.45,
    rating_count: 95,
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
  const summaryByCategory = new Map();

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
    summaryByCategory.set(cat.slug, {
      category: cat.name,
      slug: cat.slug,
      inserted: 0,
      updated: 0,
    });
  }

  for (const product of PRODUCTS) {
    const categoryId = categoryIdBySlug.get(product.categorySlug) ?? null;

    const [existingRows] = await pool.query(
      'SELECT id FROM products WHERE sku = ? LIMIT 1',
      [product.sku]
    );

    if (existingRows.length > 0) {
      await pool.query(
        `UPDATE products
         SET category_id = ?,
             brand = ?,
             name = ?,
             slug = ?,
             description = ?,
             price = ?,
             compare_at_price = ?,
             stock = ?,
             images = ?,
             is_featured = ?,
             is_active = TRUE,
             rating_average = ?,
             rating_count = ?
         WHERE sku = ?`,
        [
          categoryId,
          product.brand,
          product.name,
          product.slug,
          product.description,
          product.price,
          product.compare_at_price,
          product.stock,
          JSON.stringify(product.images),
          product.is_featured,
          product.rating_average,
          product.rating_count,
          product.sku,
        ]
      );
      summaryByCategory.get(product.categorySlug).updated += 1;
    } else {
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
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?)`,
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
      summaryByCategory.get(product.categorySlug).inserted += 1;
    }
  }

  const [countRows] = await pool.query(
    `SELECT c.slug, COUNT(p.id) AS total
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
     GROUP BY c.id`
  );
  const totalBySlug = new Map(countRows.map((r) => [r.slug, Number(r.total)]));

  const summaryTable = Array.from(summaryByCategory.values()).map((entry) => ({
    ...entry,
    totalInDb: totalBySlug.get(entry.slug) ?? 0,
  }));

  console.log('\nSeed Summary by Category:');
  console.table(summaryTable);
}

seedElectronics()
  .catch((error) => {
    console.error('Failed to seed electronics catalog:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
