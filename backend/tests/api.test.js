const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

async function withServer(run) {
  const server = app.listen(0);
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('public product listing rejects invalid pagination before database access', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/products?limit=0`);
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, 'INVALID_QUERY');
  });
});

test('customer routes require a bearer token', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/customers/me`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('auth session endpoint requires a bearer token', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('WhatsApp checkout requires sign-in before accepting order details', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/checkout/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [], paymentMethod: 'wire' })
    });
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('administrator order routes require authentication', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/admin/orders`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('administrator customer routes require authentication', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/admin/customers`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('product detail rejects slugs outside the catalogue format before database access', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/products/Invalid_Slug`);
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, 'INVALID_PATH_PARAMETER');
  });
});
