import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { pool } from '../src/config/database.js';

describe('Phase 5: Cart, Coupons, Checkout, and Orders APIs', () => {
  let server;
  let baseUrl;
  let userACookie;
  let userBCookie;
  let testProductId;
  let initialStock = 10;
  let createdOrderId;
  const userAEmail = `p5_userA_${Date.now()}@example.com`;
  const userBEmail = `p5_userB_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  const testSku = `P5-SKU-${Date.now()}`;
  const validCouponCode = `NOVA10_${Date.now()}`.slice(0, 24);
  const expiredCouponCode = `EXP_${Date.now()}`.slice(0, 24);

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    const regA = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'User A', email: userAEmail, password: testPassword }),
    });
    assert.equal(regA.status, 201);
    userACookie = regA.headers.get('set-cookie').split(';')[0];

    const regB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'User B', email: userBEmail, password: testPassword }),
    });
    assert.equal(regB.status, 201);
    userBCookie = regB.headers.get('set-cookie').split(';')[0];

    const [prodRes] = await pool.query(
      `INSERT INTO products (brand, name, slug, sku, price, stock, images, is_active)
       VALUES ('TestBrand', 'Phase5 Test Phone', ?, ?, 20000.00, ?, '["/assets/products/iphone-15.jpg"]', TRUE)`,
      [`p5-test-phone-${Date.now()}`, testSku, initialStock]
    );
    testProductId = prodRes.insertId;

    await pool.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active)
       VALUES (?, '10% off up to 3000', 'percentage', 10.00, 10000.00, 3000.00, 5, TRUE)`,
      [validCouponCode]
    );

    await pool.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, expires_at, is_active)
       VALUES (?, 'Expired coupon', 'fixed', 500.00, 0.00, '2020-01-01 00:00:00', TRUE)`,
      [expiredCouponCode]
    );
  });

  after(async () => {
    if (createdOrderId) {
      await pool.query('DELETE FROM orders WHERE id = ?', [createdOrderId]).catch(() => {});
    }
    await pool.query('DELETE FROM cart_items WHERE product_id = ?', [testProductId]).catch(() => {});
    await pool.query('DELETE FROM products WHERE id = ?', [testProductId]).catch(() => {});
    await pool
      .query('DELETE FROM coupons WHERE code IN (?, ?)', [validCouponCode, expiredCouponCode])
      .catch(() => {});
    await pool
      .query('DELETE FROM users WHERE email IN (?, ?)', [userAEmail, userBEmail])
      .catch(() => {});
    await pool.end();
    await new Promise((resolve) => server.close(resolve));
  });

  it('401: cart, coupon, and order endpoints require authentication', async () => {
    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(cartRes.status, 401);

    const couponRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: validCouponCode }),
    });
    assert.equal(couponRes.status, 401);

    const ordersRes = await fetch(`${baseUrl}/api/orders`);
    assert.equal(ordersRes.status, 401);
  });

  it('Cart CRUD validates input (400), checks stock (409), and updates/removes items (200/201)', async () => {
    const badQtyRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ product_id: testProductId, quantity: 0 }),
    });
    assert.equal(badQtyRes.status, 400);

    const overStockRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ product_id: testProductId, quantity: 50 }),
    });
    assert.equal(overStockRes.status, 409);

    const addRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ product_id: testProductId, quantity: 2 }),
    });
    assert.equal(addRes.status, 201);
    const addBody = await addRes.json();
    assert.equal(addBody.data.summary.totalQuantity, 2);
    assert.equal(addBody.data.summary.subtotal, 40000);

    const patchRes = await fetch(`${baseUrl}/api/cart/items/${testProductId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ quantity: 3 }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.data.summary.totalQuantity, 3);
    assert.equal(patchBody.data.summary.subtotal, 60000);

    const delItemRes = await fetch(`${baseUrl}/api/cart/items/${testProductId}`, {
      method: 'DELETE',
      headers: { Cookie: userACookie },
    });
    assert.equal(delItemRes.status, 200);
    const delItemBody = await delItemRes.json();
    assert.equal(delItemBody.data.items.length, 0);
  });

  it('End-to-end: GET /api/products -> select returned product ID -> POST /api/cart/items returns 201', async () => {
    const productsRes = await fetch(`${baseUrl}/api/products?limit=1`);
    assert.equal(productsRes.status, 200);
    const productsBody = await productsRes.json();
    const selectedProduct = productsBody.data.products[0];
    assert.ok(selectedProduct?.id, 'Expected at least one seeded product from GET /api/products');

    const addRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userBCookie },
      body: JSON.stringify({ product_id: selectedProduct.id, quantity: 1 }),
    });
    assert.equal(addRes.status, 201);
    const addBody = await addRes.json();
    assert.equal(addBody.success, true);
    assert.equal(addBody.data.items[0].product_id, selectedProduct.id);

    await fetch(`${baseUrl}/api/cart`, {
      method: 'DELETE',
      headers: { Cookie: userBCookie },
    });
  });

  it('POST /api/coupons/validate validates coupon against server cart subtotal', async () => {
    await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ product_id: testProductId, quantity: 2 }),
    });

    const validRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ code: validCouponCode }),
    });
    assert.equal(validRes.status, 200);
    const validBody = await validRes.json();
    // 10% of 40000 = 4000, capped at max_discount_amount 3000
    assert.equal(validBody.data.discount_amount, 3000);

    const expiredRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ code: expiredCouponCode }),
    });
    assert.equal(expiredRes.status, 400);

    const missingRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({ code: 'DOES_NOT_EXIST' }),
    });
    assert.equal(missingRes.status, 404);
  });

  it('POST /api/orders creates order transactionally, reduces stock, clears cart, and isolates user access', async () => {
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({
        coupon_code: validCouponCode,
        payment_method: 'upi',
        // Attempted client tampering (must be ignored by server)
        subtotal: 1,
        total_amount: 1,
        shipping_address: {
          fullName: 'User A',
          phone: '9876543210',
          addressLine1: '123 MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
        },
      }),
    });

    assert.equal(orderRes.status, 201);
    const orderBody = await orderRes.json();
    const order = orderBody.data.order;
    createdOrderId = order.id;

    // Server-computed: subtotal = 40000, discount = 3000, taxable = 37000, tax (18%) = 6660, shipping = 0, total = 43660
    assert.equal(order.subtotal, 40000);
    assert.equal(order.discount_amount, 3000);
    assert.equal(order.tax_amount, 6660);
    assert.equal(order.shipping_amount, 0);
    assert.equal(order.total_amount, 43660);
    assert.equal(order.items.length, 1);
    assert.equal(order.items[0].product_image, '/assets/products/iphone-15.jpg');

    // Cart should now be empty
    const cartAfter = await fetch(`${baseUrl}/api/cart`, {
      headers: { Cookie: userACookie },
    });
    const cartAfterBody = await cartAfter.json();
    assert.equal(cartAfterBody.data.items.length, 0);

    // Product stock should be reduced from 10 to 8
    const [prodRows] = await pool.query('SELECT stock FROM products WHERE id = ?', [testProductId]);
    assert.equal(Number(prodRows[0].stock), initialStock - 2);

    // Empty cart checkout should return 400
    const emptyOrderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userACookie },
      body: JSON.stringify({
        shipping_address: {
          fullName: 'User A',
          phone: '9876543210',
          addressLine1: '123 MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
        },
      }),
    });
    assert.equal(emptyOrderRes.status, 400);

    // User A can view their order list and details with product_image; User B gets 404
    const listRes = await fetch(`${baseUrl}/api/orders`, {
      headers: { Cookie: userACookie },
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.data.orders[0].item_names, 'Phase5 Test Phone');
    assert.equal(listBody.data.orders[0].product_image, '/assets/products/iphone-15.jpg');

    const ownerRes = await fetch(`${baseUrl}/api/orders/${createdOrderId}`, {
      headers: { Cookie: userACookie },
    });
    assert.equal(ownerRes.status, 200);
    const ownerBody = await ownerRes.json();
    assert.equal(ownerBody.data.order.items[0].product_image, '/assets/products/iphone-15.jpg');

    // Legacy order item with NULL product_image falls back to current product image
    await pool.query('UPDATE order_items SET product_image = NULL WHERE order_id = ?', [
      createdOrderId,
    ]);
    const fallbackRes = await fetch(`${baseUrl}/api/orders/${createdOrderId}`, {
      headers: { Cookie: userACookie },
    });
    assert.equal(fallbackRes.status, 200);
    const fallbackBody = await fallbackRes.json();
    assert.equal(fallbackBody.data.order.items[0].product_image, '/assets/products/iphone-15.jpg');

    const otherUserRes = await fetch(`${baseUrl}/api/orders/${createdOrderId}`, {
      headers: { Cookie: userBCookie },
    });
    assert.equal(otherUserRes.status, 404);
  });
});
