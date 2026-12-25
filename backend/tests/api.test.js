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

test('request correlation IDs are generated or accepted only in UUID format', async () => {
  await withServer(async baseUrl => {
    const generated = await fetch(`${baseUrl}/api/health`);
    const generatedId = generated.headers.get('x-correlation-id');
    assert.match(generatedId, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

    const accepted = '123e4567-e89b-42d3-a456-426614174000';
    const acceptedResponse = await fetch(`${baseUrl}/api/health`, { headers: { 'X-Correlation-ID': accepted } });
    assert.equal(acceptedResponse.headers.get('x-correlation-id'), accepted);

    const rejected = await fetch(`${baseUrl}/api/health`, { headers: { 'X-Correlation-ID': 'not-a-uuid bearer sensitive' } });
    assert.notEqual(rejected.headers.get('x-correlation-id'), 'not-a-uuid bearer sensitive');
    assert.match(rejected.headers.get('x-correlation-id'), /^[0-9a-f-]{36}$/i);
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
