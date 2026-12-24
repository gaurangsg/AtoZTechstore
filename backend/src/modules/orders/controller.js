const service = require('./service');

async function getOrders(req, res) {
  const result = await service.listCustomerOrders(req.authUser.id, req.validatedQuery);
  res.json({
    data: result.orders,
    meta: {
      limit: req.validatedQuery.limit,
      offset: req.validatedQuery.offset,
      total: result.total
    }
  });
}

module.exports = { getOrders };
