const { unwrapQueryResult } = require('../../repositories/queryResult');

async function createWhatsAppOrder(client, order) {
  try {
    const result = await client.rpc('create_whatsapp_order', {
      p_user_id: order.userId,
      p_guest_email: order.customer.email || null,
      p_customer_snapshot: {
        recipient_name: order.customer.fullName,
        phone: order.customer.phone,
        email: order.customer.email || null,
        address: order.customer.address
      },
      p_customer_note: order.customerNote || null,
      p_payment_method: order.paymentMethod,
      p_items: order.items
    });

    return unwrapQueryResult(result, 'Failed to save the order before WhatsApp handoff.');
  } catch (error) {
    error.stage = 'rpc_execution';
    throw error;
  }
}

module.exports = { createWhatsAppOrder };
