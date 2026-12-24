const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getProductInventory(req, res) {
  res.json({ data: await service.findProductInventory(req.params.productId) });
}

async function getVariantInventory(req, res) {
  const inventory = await service.findVariantInventory(req.params.variantId);
  if (!inventory) {
    throw new HttpError(404, 'INVENTORY_NOT_FOUND', 'The inventory record was not found.');
  }
  res.json({ data: inventory });
}

async function getMovements(req, res) {
  res.json({
    data: await service.listMovements(req.params.productId, req.validatedQuery.limit)
  });
}

module.exports = { getProductInventory, getVariantInventory, getMovements };
