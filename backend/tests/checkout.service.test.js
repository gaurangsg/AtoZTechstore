const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveOrderItems } = require('../src/modules/checkout/service');

test('checkout prices come from the server catalogue, not submitted cart prices', () => {
  const [item] = resolveOrderItems([{
    productId: 'v42-pro',
    variantId: 'v42-pro-black-silver',
    quantity: 2,
    unitPricePaise: 1
  }]);

  assert.equal(item.unitPricePaise, 149900);
  assert.equal(item.productName, 'V4.1 EMS Foot & Hand Massager');
});

test('checkout marks the unconfirmed kada price for WhatsApp confirmation', () => {
  const [item] = resolveOrderItems([{
    productId: 'bracelet-kada-collection',
    variantId: 'bracelet-kada-collection',
    quantity: 1
  }]);

  assert.equal(item.unitPricePaise, 0);
  assert.equal(item.pricePendingConfirmation, true);
});

test('checkout rejects unknown products and variants', () => {
  assert.throws(
    () => resolveOrderItems([{ productId: 'unknown-product', variantId: 'unknown', quantity: 1 }]),
    { code: 'PRODUCT_NOT_ORDERABLE' }
  );
  assert.throws(
    () => resolveOrderItems([{ productId: 'v42-pro', variantId: 'unknown', quantity: 1 }]),
    { code: 'VARIANT_NOT_ORDERABLE' }
  );
});
