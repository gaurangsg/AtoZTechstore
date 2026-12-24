const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getCurrentAdmin(req, res) {
  if (!req.adminRole) {
    throw new HttpError(403, 'FORBIDDEN', 'This operation requires an administrator role.');
  }
  res.json({ data: { userId: req.authUser.id, role: req.adminRole } });
}

async function getAdministrators(req, res) {
  res.json({ data: await service.listAdministrators(req.validatedQuery.limit) });
}

async function getCustomers(req, res) {
  const result = await service.listCustomers(req.validatedQuery);
  res.json({
    data: result.customers,
    meta: {
      limit: req.validatedQuery.limit,
      offset: req.validatedQuery.offset,
      total: result.total
    }
  });
}

async function getOrders(req, res) {
  const result = await service.listOrders(req.validatedQuery);
  res.json({
    data: result.orders,
    meta: {
      limit: req.validatedQuery.limit,
      offset: req.validatedQuery.offset,
      total: result.total,
      summary: result.summary
    }
  });
}

async function updateOrder(req, res) {
  const order = await service.updateOrder({
    ...req.validatedBody,
    orderId: req.validatedParams.orderId,
    changedBy: req.authUser.id
  });
  res.json({ data: order });
}

module.exports = { getCurrentAdmin, getAdministrators, getCustomers, getOrders, updateOrder };
