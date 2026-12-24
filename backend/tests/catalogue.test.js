const test = require('node:test');
const assert = require('node:assert/strict');
const { publicProduct } = require('../src/modules/catalogue/repository');

test('public product response excludes inactive variants and their images', () => {
  const product = publicProduct({
    product_variants: [
      { id: 'active-variant', status: 'active' },
      { id: 'inactive-variant', status: 'inactive' }
    ],
    product_images: [
      { id: 'base', variant_id: null, is_active: true, sort_order: 2 },
      { id: 'inactive-image', variant_id: null, is_active: false, sort_order: 1 },
      { id: 'active-variant-image', variant_id: 'active-variant', is_active: true, sort_order: 1 },
      { id: 'inactive-variant-image', variant_id: 'inactive-variant', is_active: true, sort_order: 0 }
    ]
  });

  assert.deepEqual(product.product_variants.map(variant => variant.id), ['active-variant']);
  assert.deepEqual(
    product.product_images.map(image => image.id),
    ['active-variant-image', 'base']
  );
});
