const service = require('./service');

async function createOrder(req, res) {
  const order = await service.createWhatsAppOrder({
    ...req.validatedBody,
    customer: {
      ...req.validatedBody.customer,
      email: req.validatedBody.customer.email || req.authUser.email || undefined
    },
    userId: req.authUser.id
  });

  res.status(201).json({ data: order });
}

module.exports = { createOrder };
