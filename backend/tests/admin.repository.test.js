const test = require('node:test');
const assert = require('node:assert/strict');
const { listCustomers } = require('../src/modules/admin/repository');

test('admin customer listing returns a limited page of profile details and total count', async () => {
  const customers = [
    { id: 'customer-1', email: 'one@example.com', full_name: 'Customer One', phone: '1234567890' }
  ];
  const calls = [];
  const query = {
    select(fields, options) {
      calls.push(['select', fields, options]);
      return this;
    },
    order(field, options) {
      calls.push(['order', field, options]);
      return this;
    },
    range(start, end) {
      calls.push(['range', start, end]);
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve({ data: customers, count: 8, error: null }).then(resolve, reject);
    }
  };
  const client = {
    from(table) {
      assert.equal(table, 'profiles');
      return query;
    }
  };

  const result = await listCustomers(client, { limit: 3, offset: 3 });

  assert.deepEqual(result, { customers, total: 8 });
  assert.deepEqual(calls, [
    ['select', 'id, email, full_name, phone, created_at', { count: 'exact' }],
    ['order', 'created_at', { ascending: false }],
    ['range', 3, 5]
  ]);
});
