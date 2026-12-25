const { getSupabaseAdminClient } = require('../../config/supabase');
const { HttpError } = require('../../errors/HttpError');
const repository = require('./repository');

const orderableProducts = new Map([
  ['v42-pro', {
    name: 'V4.1 EMS Foot & Hand Massager',
    sku: 'ATOZ-V41-EMS',
    pricePaise: 149900,
    variants: new Map([
      ['v42-pro-black-silver', 'Black / Silver'],
      ['v42-pro-pink-silver', 'Black / Pink']
    ])
  }],
  ['bracelet-kada-collection', {
    name: '925 Sterling Silver Kada — Six Designs',
    sku: 'ATOZ-KADA-925',
    pricePaise: 0,
    pricePendingConfirmation: true,
    variants: new Map([['bracelet-kada-collection', 'Six-design collection']])
  }],
  ['superhero-book-stand', {
    name: 'Superhero Metal Book Stand',
    sku: 'ATOZ-BOOKSTAND-SUPERHERO',
    pricePaise: 49900,
    variants: new Map([['superhero-book-stand-standard', 'Superhero design']])
  }],
  ['women-book-stand', {
    name: 'Superwoman Adjustable Reading Stand',
    sku: 'ATOZ-BOOKSTAND-SUPERWOMAN',
    pricePaise: 49900,
    variants: new Map([['women-book-stand-standard', 'Superwoman design']])
  }],
  ['bracelet-woven', {
    name: 'Woven Silver-Tone Bracelet',
    sku: 'ATOZ-BRACELET-WOVEN',
    pricePaise: 0,
    pricePendingConfirmation: true,
    variants: new Map([['bracelet-woven-standard', 'Standard']])
  }],
  ['bracelet-dark-link', {
    name: 'Dark-Link Bracelet',
    sku: 'ATOZ-BRACELET-DARK-LINK',
    pricePaise: 0,
    pricePendingConfirmation: true,
    variants: new Map([['bracelet-dark-link-standard', 'Standard']])
  }],
  ['bracelet-silver', {
    name: 'Silver-Tone Bracelet',
    sku: 'ATOZ-BRACELET-SILVER',
    pricePaise: 0,
    pricePendingConfirmation: true,
    variants: new Map([['bracelet-silver-standard', 'Standard']])
  }],
  ['bracelet-pair', {
    name: 'Silver-Tone Bracelet Pair',
    sku: 'ATOZ-BRACELET-PAIR',
    pricePaise: 0,
    pricePendingConfirmation: true,
    variants: new Map([['bracelet-pair-standard', 'Pair']])
  }]
]);

function resolveOrderItems(items) {
  return items.map(({ productId, variantId, quantity }) => {
    const product = orderableProducts.get(productId);
    if (!product) {
      throw new HttpError(400, 'PRODUCT_NOT_ORDERABLE', 'A product in the cart is not available for checkout.');
    }

    const variantName = product.variants.get(variantId);
    if (!variantName) {
      throw new HttpError(400, 'VARIANT_NOT_ORDERABLE', 'A product option in the cart is no longer available.');
    }

    return {
      productName: product.name,
      productSku: product.sku,
      variantName,
      quantity,
      unitPricePaise: product.pricePaise,
      pricePendingConfirmation: Boolean(product.pricePendingConfirmation)
    };
  });
}

async function createWhatsAppOrder(order, orderRepository = repository) {
  try {
    const items = resolveOrderItems(order.items);
    const customer = { ...order.customer, phone: order.customer.phone.replace(/\D/g, '') };
    let client;
    try {
      client = getSupabaseAdminClient();
    } catch (error) {
      error.stage = 'supabase_client_initialization';
      throw error;
    }
    return await orderRepository.createWhatsAppOrder(client, { ...order, customer, items });
  } catch (error) {
    error.stage = error.stage || 'checkout_service';
    throw error;
  }
}

module.exports = {
  createWhatsAppOrder,
  resolveOrderItems
};
