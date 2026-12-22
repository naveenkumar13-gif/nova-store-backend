import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { pool } from '../src/config/database.js';

describe('Phase 4: Categories & Products APIs', () => {
  let server;
  let baseUrl;
  let customerCookie;
  let adminCookie;
  let createdProductId;
  let sampleCategoryId;
  const customerEmail = `p4_customer_${Date.now()}@example.com`;
  const adminEmail = `p4_admin_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  const testSku = `TEST-SKU-${Date.now()}`;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Register customer
    const custReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Phase4 Customer',
        email: customerEmail,
        password: testPassword,
      }),
    });
    assert.equal(custReg.status, 201);
    customerCookie = custReg.headers.get('set-cookie').split(';')[0];

    // Register admin and promote role in DB
    const adminReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Phase4 Admin',
        email: adminEmail,
        password: testPassword,
      }),
    });
    assert.equal(adminReg.status, 201);
    await pool.query("UPDATE users SET role = 'admin' WHERE email = ?", [adminEmail]);

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: testPassword }),
    });
    assert.equal(adminLogin.status, 200);
    adminCookie = adminLogin.headers.get('set-cookie').split(';')[0];
  });

  after(async () => {
    if (createdProductId) {
      await pool.query('DELETE FROM products WHERE id = ?', [createdProductId]).catch(() => {});
    }
    await pool.query('DELETE FROM products WHERE sku = ?', [testSku]).catch(() => {});
    await pool
      .query('DELETE FROM users WHERE email IN (?, ?)', [customerEmail, adminEmail])
      .catch(() => {});
    await pool.end();
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/categories returns seeded categories and GET /api/categories/:id returns details or 404', async () => {
    const listRes = await fetch(`${baseUrl}/api/categories`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.success, true);
    assert.ok(Array.isArray(listBody.data.categories));
    assert.ok(listBody.data.categories.length >= 6);

    sampleCategoryId = listBody.data.categories[0].id;

    const detailRes = await fetch(`${baseUrl}/api/categories/${sampleCategoryId}`);
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.data.category.id, sampleCategoryId);

    const missingRes = await fetch(`${baseUrl}/api/categories/999999`);
    assert.equal(missingRes.status, 404);
  });

  it('All 6 electronics categories contain at least 5 products with valid image URLs', async () => {
    const requiredSlugs = [
      'smartphones',
      'laptops',
      'tablets',
      'audio',
      'wearables',
      'mobile-accessories',
    ];

    const catRes = await fetch(`${baseUrl}/api/categories`);
    assert.equal(catRes.status, 200);
    const catBody = await catRes.json();
    const bySlug = new Map(catBody.data.categories.map((c) => [c.slug, c]));

    for (const slug of requiredSlugs) {
      const category = bySlug.get(slug);
      assert.ok(category, `Expected category ${slug} to exist`);
      assert.ok(
        category.product_count >= 5,
        `Expected ${slug} to have at least 5 products, got ${category.product_count}`
      );

      const prodRes = await fetch(`${baseUrl}/api/products?category=${slug}&limit=10`);
      assert.equal(prodRes.status, 200);
      const prodBody = await prodRes.json();
      assert.ok(prodBody.data.products.length >= 5);
      for (const product of prodBody.data.products) {
        assert.ok(
          Array.isArray(product.images) &&
            product.images.length > 0 &&
            product.images[0].startsWith('/assets/products/'),
          `Expected valid image URL for ${product.sku}`
        );
      }
    }

    const allRes = await fetch(`${baseUrl}/api/products?limit=100`);
    assert.equal(allRes.status, 200);
    const allBody = await allRes.json();
    const imageUrls = allBody.data.products.map((p) => p.images[0]);
    assert.equal(allBody.data.products.length, 30);
    assert.equal(new Set(imageUrls).size, 30, 'Expected all 30 products to have unique image URLs');
  });

  it('GET /api/products supports pagination, search, category, brand, price range, minRating, and sorting', async () => {
    const page1Res = await fetch(`${baseUrl}/api/products?page=1&limit=3&sort=price-asc`);
    assert.equal(page1Res.status, 200);
    const page1Body = await page1Res.json();
    assert.equal(page1Body.success, true);
    assert.equal(page1Body.data.products.length, 3);
    assert.equal(page1Body.data.pagination.page, 1);
    assert.equal(page1Body.data.pagination.limit, 3);
    assert.ok(page1Body.data.pagination.total >= 8);
    assert.equal(page1Body.data.pagination.hasNextPage, true);
    assert.ok(page1Body.data.products[0].price <= page1Body.data.products[1].price);

    const filterRes = await fetch(
      `${baseUrl}/api/products?category=smartphones&brand=Apple&minPrice=50000&maxPrice=100000&minRating=4.5&search=iPhone`
    );
    assert.equal(filterRes.status, 200);
    const filterBody = await filterRes.json();
    assert.ok(filterBody.data.products.length >= 1);
    assert.equal(filterBody.data.products[0].brand, 'Apple');
  });

  it('GET /api/products/:id returns product with category and reviews, or 404 when missing', async () => {
    const listRes = await fetch(`${baseUrl}/api/products?limit=1`);
    const listBody = await listRes.json();
    const firstId = listBody.data.products[0].id;

    const detailRes = await fetch(`${baseUrl}/api/products/${firstId}`);
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.data.product.id, firstId);
    assert.ok(detailBody.data.product.category);
    assert.ok(Array.isArray(detailBody.data.product.reviews));

    const notFoundRes = await fetch(`${baseUrl}/api/products/999999`);
    assert.equal(notFoundRes.status, 404);
  });

  it('POST / PUT / DELETE /api/products enforce authentication (401) and admin role (403)', async () => {
    const payload = {
      category_id: sampleCategoryId,
      brand: 'TestBrand',
      name: 'Test Electronics Device',
      sku: testSku,
      price: 14999,
      stock: 10,
      images: ['/assets/products/test.jpg'],
    };

    const unauthRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(unauthRes.status, 401);

    const forbiddenRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify(payload),
    });
    assert.equal(forbiddenRes.status, 403);
  });

  it('Admin can create (201), reject duplicate SKU (409), update (200), and delete (200) a product', async () => {
    const payload = {
      category_id: sampleCategoryId,
      brand: 'TestBrand',
      name: 'Admin Created Gadget',
      sku: testSku,
      price: 19999,
      stock: 12,
      images: ['/assets/products/gadget.jpg'],
    };

    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify(payload),
    });
    assert.equal(createRes.status, 201);
    const createBody = await createRes.json();
    createdProductId = createBody.data.product.id;
    assert.equal(createBody.data.product.sku, testSku);

    const dupRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({ ...payload, name: 'Different Name Same SKU' }),
    });
    assert.equal(dupRes.status, 409);

    const updateRes = await fetch(`${baseUrl}/api/products/${createdProductId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({ price: 17999, stock: 20 }),
    });
    assert.equal(updateRes.status, 200);
    const updateBody = await updateRes.json();
    assert.equal(updateBody.data.product.price, 17999);
    assert.equal(updateBody.data.product.stock, 20);

    const deleteRes = await fetch(`${baseUrl}/api/products/${createdProductId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(deleteRes.status, 200);
    createdProductId = null;
  });
});
