const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

test('health route returns an operational status', async () => {
  const server = app.listen(0);
  const address = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'atoz-backend');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
