const service = require('./service');

async function createOrder(req, res) {
  const order = await service.createWhatsAppOrder({
    ...req.validatedBody,
    userId: req.authUser?.id || null
  });

  res.status(201).json({ data: order });
}

module.exports = { createOrder };
